import { buildGraph, SimGraph } from "../core/graph";
import {
  DelaySimState,
  NodeState,
  PoolSimState,
  SimEdge,
  SimNode,
} from "../core/types";
import { clampInt, EdgeResolveIndex, getNodeType, isModifierEdge, isTriggerEdge } from "../utils";
import { TreeBuilderService } from "./tree-builder.service";
import { TreeExecutorService } from "./tree-executor.service";
import {
  StepResult,
  EngineTreeBuildContext,
  TreeCommitEvent,
  TreeEngineOptions,
  TransferTreeNode,
  TreeStoreCommitCallback,
  SimulationStepRequest,
  PendingTransferTask,
} from "./tree-types";
import { NodeBehaviorEngineContext } from "./strategies/node-behavior.interface";

export interface SimulationObserver {
  onNodeUpdated?(nodeId: string, data: Record<string, unknown>): void;
  onEventPushed?(event: TreeCommitEvent): void;
}

function createDefaultState(node: SimNode): NodeState {
  const type = getNodeType(node);
  if (type === "pool") {
    const value =
      typeof node.data?.value === "number"
        ? node.data.value
        : typeof node.data?.initialValue === "number"
          ? node.data.initialValue
          : 0;
    return { type: "pool", value: clampInt(value) } as PoolSimState;
  }
  if (type === "delay") {
    const buffer = Array.isArray(node.data?.buffer) ? node.data.buffer : [];
    return { type: "delay", buffer } as DelaySimState;
  }
  return { type: "default" };
}

function buildStateSnapshot(nodes: SimNode[], edges: SimEdge[]): SimGraph {
  return buildGraph(nodes, edges);
}

/**
 * Checks whether the node data has changed in a way that requires updating its state.
 */
function hasNodeDataChanged(oldNode: SimNode | undefined, newNode: SimNode): boolean {
  if (!oldNode) return true; // new node

  const oldData = oldNode.data;
  const newData = newNode.data;

  // For pools, compare initialValue and value
  const nodeType = getNodeType(newNode);
  if (nodeType === "pool") {
    if (oldData.initialValue !== newData.initialValue) return true;
    if (oldData.value !== newData.value) return true;
  }
  return false;
}

/**
 * Updates the node state based on new data.
 * For pools: if initialValue changed -> set value = initialValue.
 * If value changed (from UI) -> set value = new value.
 */
function updateNodeState(
  oldState: NodeState | undefined,
  newNode: SimNode,
  keepOldValue = false
): NodeState {
  const nodeType = getNodeType(newNode);
  if (nodeType === "pool") {
    const initialValue = typeof newNode.data?.initialValue === "number"
      ? newNode.data.initialValue
      : 0;
    let newValue = initialValue;
    // If we want to keep the old value (e.g., during a normal graph update without changes)
    if (keepOldValue && oldState && oldState.type === "pool") {
      newValue = oldState.value;
    }
    // If node data has explicit value (from UI) - use it
    if (typeof newNode.data?.value === "number" && newNode.data.value !== newValue) {
      newValue = newNode.data.value;
    }
    return { type: "pool", value: clampInt(newValue) };
  }
  if (nodeType === "delay") {
    if (oldState && oldState.type === "delay") return oldState;
    return { type: "delay", buffer: [] };
  }
  return { type: "default" };
}

export class TreeBasedEngine {
  private graph: SimGraph;
  private nodeStates = new Map<string, NodeState>();
  private time = 0;
  private pendingEvents: TreeCommitEvent[] = [];
  private sourcesGeneratedThisTick = new Set<string>();
  private commitStore?: TreeStoreCommitCallback;
  private random: () => number;
  private recordEvents: boolean;
  private prevNodesMap: Map<string, SimNode> = new Map(); // keep previous nodes
  private observers: SimulationObserver[] = [];
  private builder = new TreeBuilderService();
  private executor = new TreeExecutorService();
  private parameters: import('@tula/shared-types').Parameter[] = [];
  private cachedNodes: SimNode[] = [];
  private cachedEdges: SimEdge[] = [];
  private delayNodeIds: string[] = [];
  private poolNodes: SimNode[] = [];
  private poolNodeIds: string[] = [];
  private candidateRootNodes: SimNode[] = [];
  private nodesWithIncomingTrigger = new Set<string>();
  private nodeTypes = new Map<string, string>();
  private stepNodeStates = new Map<string, NodeState>();
  private stepPoolScratch = new Map<string, PoolSimState>();
  private stepDelayScratch = new Map<string, DelaySimState>();
  private nodeIdsByName = new Map<string, string[]>();
  private resolveIndex: EdgeResolveIndex = { nodeMap: new Map(), incomingEdgesMap: new Map() };
  private _nodesByNameMap?: Map<string, Array<{ id: string; state: NodeState | undefined }>>;
  private _behaviorContext?: NodeBehaviorEngineContext;

  constructor(nodes: SimNode[], edges: SimEdge[], options?: TreeEngineOptions) {
    this.graph = buildStateSnapshot(nodes, edges);
    this.nodeStates = new Map(
      nodes.map((node) => [node.id, createDefaultState(node)]),
    );
    nodes.forEach((node) => this.prevNodesMap.set(node.id, { ...node }));
    this.commitStore = options?.commitStore;
    this.random = options?.random ?? Math.random;
    this.recordEvents = options?.recordEvents ?? true;
    this.rebuildCaches();
  }

  private rebuildCaches(): void {
    this.cachedNodes = Array.from(this.graph.nodes.values());
    this.cachedEdges = Array.from(this.graph.edges.values());
    this.delayNodeIds = [];
    this.poolNodes = [];
    this.poolNodeIds = [];
    this.candidateRootNodes = [];
    this.nodesWithIncomingTrigger = new Set();
    this.nodeTypes = new Map();
    this.stepNodeStates = new Map();
    this.stepPoolScratch = new Map();
    this.stepDelayScratch = new Map();
    this.nodeIdsByName = new Map();

    for (let i = 0; i < this.cachedEdges.length; i++) {
      const e = this.cachedEdges[i];
      if (isTriggerEdge(e)) {
        this.nodesWithIncomingTrigger.add(e.target);
      }
    }

    for (let i = 0; i < this.cachedNodes.length; i++) {
      const n = this.cachedNodes[i];
      const nType = getNodeType(n);
      this.nodeTypes.set(n.id, nType);

      if (nType === "pool") {
        this.poolNodes.push(n);
        this.poolNodeIds.push(n.id);
        const scratch: PoolSimState = { type: "pool", value: 0 };
        this.stepPoolScratch.set(n.id, scratch);
        this.stepNodeStates.set(n.id, scratch);
      } else if (nType === "delay") {
        this.delayNodeIds.push(n.id);
        const scratch: DelaySimState = { type: "delay", buffer: [] };
        this.stepDelayScratch.set(n.id, scratch);
        this.stepNodeStates.set(n.id, scratch);
      } else {
        this.stepNodeStates.set(n.id, this.nodeStates.get(n.id) ?? { type: "default" });
      }

      if (
        (nType === "source" && n.data?.distributionType !== "deterministic") ||
        ((nType === "pool" || nType === "source" || nType === "delay") &&
          !this.nodesWithIncomingTrigger.has(n.id))
      ) {
        this.candidateRootNodes.push(n);
      }

      const nName = n.data?.name;
      if (typeof nName === "string") {
        let arr = this.nodeIdsByName.get(nName);
        if (!arr) {
          arr = [];
          this.nodeIdsByName.set(nName, arr);
        }
        arr.push(n.id);
      }
    }

    const incomingEdgesMap = new Map<string, SimEdge[]>();
    for (let i = 0; i < this.cachedEdges.length; i++) {
      const e = this.cachedEdges[i];
      if (isTriggerEdge(e) || isModifierEdge(e)) continue;
      let list = incomingEdgesMap.get(e.target);
      if (!list) {
        list = [];
        incomingEdgesMap.set(e.target, list);
      }
      list.push(e);
    }
    this.resolveIndex = {
      nodeMap: this.graph.nodes,
      incomingEdgesMap,
    };
    this._nodesByNameMap = undefined;
  }

  public getResolveIndex(): EdgeResolveIndex {
    return this.resolveIndex;
  }

  /**
   * Resets per-micro-step transient state (`time`, `sourcesGeneratedThisTick`,
   * `_nodesByNameMap`) while preserving live `nodeStates`, `graph`, and lookup
   * caches so a single `TreeBasedEngine` instance can execute many micro-steps
   * identically to reconstructing an engine per step.
   */
  public prepareNextMicroStep(): void {
    this.time = 0;
    this.sourcesGeneratedThisTick.clear();
    this._nodesByNameMap = undefined;
  }

  public reset(): void {
    this.time = 0;
    this.pendingEvents.length = 0;
    this.sourcesGeneratedThisTick.clear();
    this.nodeStates.clear();
    for (let i = 0; i < this.cachedNodes.length; i++) {
      const node = this.cachedNodes[i];
      this.nodeStates.set(node.id, createDefaultState(node));
    }
    this._nodesByNameMap = undefined;
  }

  updateGraph(nodes: SimNode[], edges: SimEdge[]): void {
    // Keep a copy of old nodes before updating the graph
    const oldNodesMap = new Map(this.prevNodesMap);
    // Build new graph
    const newGraph = buildStateSnapshot(nodes, edges);
    // Update states
    const newStates = new Map<string, NodeState>();

    for (const newNode of nodes) {
      const oldNode = oldNodesMap.get(newNode.id);
      const changed = hasNodeDataChanged(oldNode, newNode);
      const oldState = this.nodeStates.get(newNode.id);

      if (!oldState || changed) {
        // New node or data changed - create state based on new data
        newStates.set(newNode.id, updateNodeState(oldState, newNode, false));
      } else {
        // Data did not change - keep current state
        newStates.set(newNode.id, oldState);
      }
    }

    // Update fields
    this.graph = newGraph;
    this.nodeStates = newStates;
    // Save current nodes for future comparison
    this.prevNodesMap.clear();
    nodes.forEach((node) => this.prevNodesMap.set(node.id, { ...node }));
    this.rebuildCaches();
  }

  getTime(): number {
    return this.time;
  }

  getNodeState(nodeId: string): NodeState | undefined {
    return this.nodeStates.get(nodeId);
  }

  setNodeState(nodeId: string, state: NodeState): void {
    this.nodeStates.set(nodeId, state);
  }

  getAllNodeStates(): ReadonlyMap<string, NodeState> {
    return this.nodeStates;
  }

  addObserver(observer: SimulationObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
      if (this._behaviorContext) {
        this._behaviorContext.hasEventListeners = true;
        this._behaviorContext.hasPatchConsumers = true;
      }
    }
  }

  removeObserver(observer: SimulationObserver): void {
    this.observers = this.observers.filter((o) => o !== observer);
    if (this._behaviorContext) {
      const hasEvents = Boolean(this.recordEvents || this.observers.length > 0);
      this._behaviorContext.hasEventListeners = hasEvents;
      this._behaviorContext.hasPatchConsumers = Boolean(this.commitStore || hasEvents);
    }
  }

  private pushEvent(event: TreeCommitEvent): void {
    if (this.recordEvents) {
      this.pendingEvents.push(event);
    }
    for (let i = 0; i < this.observers.length; i++) {
      this.observers[i].onEventPushed?.(event);
    }
  }

  private commitNodePatch(nodeId: string, data: Record<string, unknown>): void {
    void this.commitStore?.(nodeId, data);
    if (this.recordEvents || this.observers.length > 0) {
      this.pushEvent({
        type: "NODE_UPDATED",
        nodeId,
        data,
      });
      for (let i = 0; i < this.observers.length; i++) {
        this.observers[i].onNodeUpdated?.(nodeId, data);
      }
    }
  }

  public getNode(nodeId: string): SimNode | undefined {
    return this.graph.nodes.get(nodeId);
  }

  public getEdge(edgeId: string): SimEdge | undefined {
    return this.graph.edges.get(edgeId);
  }

  public getEdges(): SimEdge[] {
    return this.cachedEdges;
  }

  public getNodes(): SimNode[] {
    return this.cachedNodes;
  }

  private getBehaviorContext(): NodeBehaviorEngineContext {
    const hasEvents = Boolean(this.recordEvents || this.observers.length > 0);
    const hasPatches = Boolean(this.commitStore || hasEvents);
    if (!this._behaviorContext) {
      this._behaviorContext = {
        getNode: (id) => this.getNode(id),
        getNodesByName: (name: string) => {
          if (!this._nodesByNameMap) {
            this._nodesByNameMap = new Map();
            for (const n of this.graph.nodes.values()) {
              const nName = String(n.data?.name);
              let arr = this._nodesByNameMap.get(nName);
              if (!arr) {
                arr = [];
                this._nodesByNameMap.set(nName, arr);
              }
              arr.push({ id: n.id, state: this.getNodeState(n.id) });
            }
          }
          return this._nodesByNameMap.get(name) || [];
        },
        getNodeState: (id) => this.getNodeState(id),
        setNodeState: (id, state) => this.setNodeState(id, state),
        commitNodePatch: (id, data) => this.commitNodePatch(id, data),
        pushEvent: (event) => this.pushEvent(event),
        hasEventListeners: hasEvents,
        hasPatchConsumers: hasPatches,
        parameters: this.parameters,
      };
    } else {
      this._behaviorContext.hasEventListeners = hasEvents;
      this._behaviorContext.hasPatchConsumers = hasPatches;
      this._behaviorContext.parameters = this.parameters;
    }
    return this._behaviorContext;
  }

  step(request?: SimulationStepRequest): StepResult {
    if (request?.parameters) {
      this.parameters = request.parameters;
    }
    const missedEdges: string[] = [];

    let pendingTasks = request?.pendingTasks ? [...request.pendingTasks] : [];

    for (let i = 0; i < this.poolNodeIds.length; i++) {
      const id = this.poolNodeIds[i];
      const liveState = this.nodeStates.get(id);
      const scratch = this.stepPoolScratch.get(id)!;
      scratch.value = liveState && liveState.type === "pool" ? liveState.value : 0;
    }
    for (let i = 0; i < this.delayNodeIds.length; i++) {
      const id = this.delayNodeIds[i];
      const liveState = this.nodeStates.get(id);
      const scratch = this.stepDelayScratch.get(id)!;
      scratch.buffer = liveState && liveState.type === "delay" ? liveState.buffer : [];
    }

    const ctx: EngineTreeBuildContext = {
      graph: this.graph,
      nodeStates: this.stepNodeStates,
      time: this.time,
      random: this.random,
      commitStore: this.commitStore,
      missedEdges,
      sourcesGeneratedThisTick: this.sourcesGeneratedThisTick,
      parameters: request?.parameters ?? this.parameters,
      allNodes: this.cachedNodes,
      allEdges: this.cachedEdges,
      nodeIdsByName: this.nodeIdsByName,
      resolveIndex: this.resolveIndex,
      poolNodes: this.poolNodes,
      candidateRootNodes: this.candidateRootNodes,
      nodesWithIncomingTrigger: this.nodesWithIncomingTrigger,
      nodeTypes: this.nodeTypes,
    };

    if (pendingTasks.length === 0) {
      this.advanceTime();
      ctx.time = this.time;
    }

    // Always generate root tasks — pools need to react to state changes
    // from the previous micro-step (e.g., SIG_ACQUIRE_A becoming > 0)
    const rootTasks = this.builder.generateRootTasks(ctx);

    // Merge: root tasks first, so their conditions are evaluated before tokens are consumed by pending tasks
    if (pendingTasks.length === 0) {
      pendingTasks = rootTasks;
    } else {
      const allTasks = [...rootTasks];
      const rootTaskKeys = new Set<string>();
      for (let i = 0; i < rootTasks.length; i++) {
        const t = rootTasks[i];
        rootTaskKeys.add(`${t.sourceId}->${t.targetId}`);
      }
      for (let i = 0; i < pendingTasks.length; i++) {
        const pt = pendingTasks[i];
        if (!rootTaskKeys.has(`${pt.sourceId}->${pt.targetId}`)) {
          allTasks.push(pt);
        }
      }
      pendingTasks = allTasks;
    }

    const allTrees = new Map<string, TransferTreeNode>();
    const rootTrees: TransferTreeNode[] = [];

    if (pendingTasks.length > 0) {
      const waveTasks = pendingTasks;
      pendingTasks = [];

      for (let i = 0; i < waveTasks.length; i++) {
        const task = waveTasks[i];
        const { treeNode, nextTasks } = this.builder.processWaveTask(task, ctx);
        if (treeNode) {
          allTrees.set(treeNode.id, treeNode);
          if (task.parentTreeId) {
            const parent = allTrees.get(task.parentTreeId);
            if (parent) {
              parent.children.push(treeNode);
            } else {
              rootTrees.push(treeNode);
            }
          } else {
            rootTrees.push(treeNode);
          }
        }
        if (nextTasks.length > 0) {
          pendingTasks.push(...nextTasks);
        }
      }
    }

    const groups = this.builder.groupTrees(rootTrees);

    return {
      trees: rootTrees,
      groups,
      processedTrees: rootTrees.length,
      events: [],
      time: this.time,
      missedEdges,
      pendingTasks,
    };
  }
consumeEvents(): TreeCommitEvent[] {
    const events = this.pendingEvents;
    this.pendingEvents = [];
    return events;
  }

  advanceTime(): void {
    this.time += 1;
    this.sourcesGeneratedThisTick.clear();
    const shouldNotify = this.recordEvents || this.observers.length > 0 || Boolean(this.commitStore);

    for (let i = 0; i < this.delayNodeIds.length; i++) {
      const nodeId = this.delayNodeIds[i];
      const state = this.nodeStates.get(nodeId);
      if (!state || state.type !== "delay" || state.buffer.length === 0) continue;

      let readyCount = 0;
      const nextBuffer = new Array(state.buffer.length);
      for (let j = 0; j < state.buffer.length; j++) {
        const entry = state.buffer[j];
        const updated =
          entry.remainingSteps > 0
            ? { ...entry, remainingSteps: entry.remainingSteps - 1 }
            : entry;
        nextBuffer[j] = updated;
        if (updated.remainingSteps <= 0 && updated.amount > 0) {
          readyCount++;
        }
      }
      state.buffer = nextBuffer;

      if (shouldNotify && readyCount > 0) {
        this.commitNodePatch(nodeId, {
          buffer: state.buffer,
          bufferSize: state.buffer.length,
          readyCount,
        });
      }
    }
  }

  withdrawUnit(sourceNodeId: string, amount = 1, bufferEntryId?: string): void {
    this.executor.withdrawUnit(this.getBehaviorContext(), sourceNodeId, amount, bufferEntryId);
  }

  depositUnit(
    targetNodeId: string,
    amount = 1,
    context?: {
      sourceNodeId?: string;
      skipWithdraw?: boolean;
      targetPoolId?: string;
    },
  ): void {
    this.executor.depositUnit(this.getBehaviorContext(), targetNodeId, amount, context);
  }

  public peekRootTasks(): PendingTransferTask[] {
    const ctx: EngineTreeBuildContext = {
      graph: this.graph,
      nodeStates: this.nodeStates,
      time: this.time,
      random: this.random,
      commitStore: this.commitStore,
      gateWaveSelections: new Map(),
      parameters: this.parameters,
      allNodes: this.cachedNodes,
      allEdges: this.cachedEdges,
      nodeIdsByName: this.nodeIdsByName,
      resolveIndex: this.resolveIndex,
      poolNodes: this.poolNodes,
      candidateRootNodes: this.candidateRootNodes,
      nodesWithIncomingTrigger: this.nodesWithIncomingTrigger,
      nodeTypes: this.nodeTypes,
    };
    return this.builder.generateRootTasks(ctx);
  }

  async finalizeTree(tree: TransferTreeNode): Promise<TreeCommitEvent[]> {
    return this.executor.finalizeTree(this.getBehaviorContext(), tree);
  }

  commitTree(tree: TransferTreeNode): Promise<TreeCommitEvent[]> {
    return this.finalizeTree(tree);
  }

  executeTree(tree: TransferTreeNode): void {
    this.executor.executeTree(this.getBehaviorContext(), tree);
  }

  executeTrees(trees: TransferTreeNode[]): void {
    this.executor.executeTrees(this.getBehaviorContext(), trees);
  }
}
import { buildGraph, SimGraph } from "../core/graph";
import {
  DelaySimState,
  NodeState,
  PoolSimState,
  SimEdge,
  SimNode,
} from "../core/types";
import { clampInt, getNodeType } from "../utils";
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
import { NodeBehaviorRegistry } from "./strategies/behavior-registry";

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

function mergeStates(
  existing: Map<string, NodeState>,
  nodes: SimNode[],
): Map<string, NodeState> {
  const next = new Map<string, NodeState>();

  for (const node of nodes) {
    const current = existing.get(node.id);
    if (current) {
      next.set(node.id, current);
    } else {
      next.set(node.id, createDefaultState(node));
    }
  }

  return next;
}

function buildStateSnapshot(nodes: SimNode[], edges: SimEdge[]): SimGraph {
  return buildGraph(nodes, edges);
}

function getReadyDelayCount(state: NodeState | undefined): number {
  if (!state || state.type !== "delay") return 0;
  return state.buffer.filter(
    (entry) => entry.remainingSteps <= 0 && entry.amount > 0,
  ).length;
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
  private prevNodesMap: Map<string, SimNode> = new Map(); // keep previous nodes
  private observers: SimulationObserver[] = [];
  private builder = new TreeBuilderService();
  private executor = new TreeExecutorService();
  private parameters: import('@tula/shared-types').Parameter[] = [];

  constructor(nodes: SimNode[], edges: SimEdge[], options?: TreeEngineOptions) {
    this.graph = buildStateSnapshot(nodes, edges);
    this.nodeStates = new Map(
      nodes.map((node) => [node.id, createDefaultState(node)]),
    );
    nodes.forEach(node => this.prevNodesMap.set(node.id, { ...node }));
    this.commitStore = options?.commitStore;
    this.random = options?.random ?? Math.random;
  }

  /**
   * Synchronizes pool values with their initialValue.
   * Called before building transfer trees at each step.
   */
  private syncInitialValues(): void {
    for (const node of this.graph.nodes.values()) {
      if (getNodeType(node) !== "pool") continue;

      const initialValue = node.data?.initialValue;
      if (typeof initialValue !== "number" || isNaN(initialValue)) continue;

    const state = this.nodeStates.get(node.id);
    if (!state || state.type !== "pool") continue;

    const currentValue = clampInt(state.value);
    const targetValue = clampInt(initialValue);

    if (currentValue !== targetValue) {
      state.value = targetValue;
      this.nodeStates.set(node.id, state);
      this.commitNodePatch(node.id, {
        value: targetValue,
        label: String(targetValue),
      });
    }
  }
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
    nodes.forEach(node => this.prevNodesMap.set(node.id, { ...node }));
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
    }
  }

  removeObserver(observer: SimulationObserver): void {
    this.observers = this.observers.filter((o) => o !== observer);
  }

  private pushEvent(event: TreeCommitEvent): void {
    this.pendingEvents.push(event);
    this.observers.forEach((observer) => {
      observer.onEventPushed?.(event);
    });
  }

  private commitNodePatch(nodeId: string, data: Record<string, unknown>): void {
    void this.commitStore?.(nodeId, data);
    this.pushEvent({
      type: "NODE_UPDATED",
      nodeId,
      data,
    });
    this.observers.forEach((observer) => {
      observer.onNodeUpdated?.(nodeId, data);
    });
  }

  public getNode(nodeId: string): SimNode | undefined {
    return this.graph.nodes.get(nodeId);
  }

  public getEdge(edgeId: string): SimEdge | undefined {
    return this.graph.edges.get(edgeId);
  }

  public getEdges(): SimEdge[] {
    return Array.from(this.graph.edges.values());
  }

  public getNodes(): SimNode[] {
    return Array.from(this.graph.nodes.values());
  }

  private getDelayBuffer(
    state: NodeState | undefined,
  ): DelaySimState | undefined {
    return state && state.type === "delay" ? state : undefined;
  }

  private _nodesByNameMap?: Map<string, Array<{ id: string; state: NodeState | undefined }>>;

  private getBehaviorContext(): NodeBehaviorEngineContext {
    return {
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
          // The state object reference might not change, but its properties do, so we can cache the array!
          // Wait! The array contains `{ id, state }`.
          // `this.getNodeState(n.id)` returns a reference to the state. The state object mutates in place for pools!
          // So caching `{ id, state }` is perfectly fine as long as `nodeStates` map doesn't replace the state object,
          // which it doesn't! `pool.value` is updated in place.
          return this._nodesByNameMap.get(name) || [];
      },
      getNodeState: (id) => this.getNodeState(id),
      setNodeState: (id, state) => this.setNodeState(id, state),
      commitNodePatch: (id, data) => this.commitNodePatch(id, data),
      pushEvent: (event) => this.pushEvent(event),
      parameters: this.parameters,
    };
  }

  
  step(request?: SimulationStepRequest): StepResult {
    if (request?.parameters) {
      this.parameters = request.parameters;
    }
    const missedEdges: string[] = [];
    const mode = request?.mode || 'turn';
    const limit = request?.limit || (mode === 'micro' ? 1 : 100);
    
    let pendingTasks = request?.pendingTasks ? [...request.pendingTasks] : [];
    
    const clonedNodeStates = new Map<string, NodeState>();
    for (const [id, state] of this.nodeStates.entries()) {
      if (state.type === "pool") {
        clonedNodeStates.set(id, { ...state });
      } else if (state.type === "delay") {
        clonedNodeStates.set(id, { type: "delay", buffer: state.buffer.map(b => ({ ...b })) });
      } else {
        clonedNodeStates.set(id, { ...state });
      }
    }

    const ctx: EngineTreeBuildContext = {
      graph: this.graph,
      nodeStates: clonedNodeStates,
      time: this.time,
      random: this.random,
      commitStore: this.commitStore,
      missedEdges,
      gateWaveSelections: new Map(),
      sourcesGeneratedThisTick: this.sourcesGeneratedThisTick,
      parameters: request?.parameters || [],
      allNodes: Array.from(this.graph.nodes.values()),
      allEdges: Array.from(this.graph.edges.values()),
    };

    if (pendingTasks.length === 0) {
      this.advanceTime();
      ctx.time = this.time;
    }
    
    // Always generate root tasks — pools need to react to state changes
    // from the previous micro-step (e.g., SIG_ACQUIRE_A becoming > 0)
    const rootTasks = this.builder.generateRootTasks(ctx);
    
    // Merge: root tasks first, so their conditions are evaluated before tokens are consumed by pending tasks
    const allTasks = [...rootTasks];
    const rootTaskKeys = new Set(rootTasks.map(t => `${t.sourceId}->${t.targetId}`));
    for (const pt of pendingTasks) {
      if (!rootTaskKeys.has(`${pt.sourceId}->${pt.targetId}`)) {
        allTasks.push(pt);
      }
    }
    pendingTasks = allTasks;

    const allTrees = new Map<string, TransferTreeNode>();
    const rootTrees: TransferTreeNode[] = [];
    let iterations = 0;
    
    if (pendingTasks.length > 0) {
      const waveTasks = [...pendingTasks];
      pendingTasks = [];
      const waveTrees: TransferTreeNode[] = [];
      
      for (const task of waveTasks) {
        const { treeNode, nextTasks } = this.builder.processWaveTask(task, ctx);
        if (treeNode) {
           allTrees.set(treeNode.id, treeNode);
           waveTrees.push(treeNode);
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
        pendingTasks.push(...nextTasks);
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
    const events = [...this.pendingEvents];
    this.pendingEvents = [];
    return events;
  }

  advanceTime(): void {
    this.time += 1;
    this.sourcesGeneratedThisTick.clear();

    for (const node of this.graph.nodes.values()) {
      const state = this.nodeStates.get(node.id);
      if (!state || state.type !== "delay") continue;

      state.buffer = state.buffer.map((entry) =>
        entry.remainingSteps > 0
          ? { ...entry, remainingSteps: entry.remainingSteps - 1 }
          : entry,
      );

      this.nodeStates.set(node.id, state);
      const readyCount = getReadyDelayCount(state);
      if (readyCount > 0) {
        this.commitNodePatch(node.id, {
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
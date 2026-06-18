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
  TreeBuildContext,
  TreeCommitEvent,
  TreeEngineOptions,
  TransferTreeNode,
  TreeStoreCommitCallback,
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
    const initialValue =
      typeof node.data?.initialValue === "number"
        ? node.data.initialValue
        : 0;
    return { type: "pool", value: clampInt(initialValue) } as PoolSimState;
  }
  if (type === "delay") {
    return { type: "delay", buffer: [] } as DelaySimState;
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
 * Проверяет, изменились ли данные узла таким образом, что нужно обновить состояние.
 */
function hasNodeDataChanged(oldNode: SimNode | undefined, newNode: SimNode): boolean {
  if (!oldNode) return true; // новый узел

  const oldData = oldNode.data;
  const newData = newNode.data;

  // Для пулов сравниваем initialValue, value, sendAmount, consumptionAmount
  const nodeType = getNodeType(newNode);
  if (nodeType === "pool") {
    if (oldData.initialValue !== newData.initialValue) return true;
    if (oldData.value !== newData.value) return true;
  }
  return false;
}

/**
 * Обновляет состояние узла на основе новых данных.
 * Для пулов: если изменился initialValue -> устанавливаем value = initialValue.
 * Если изменился value (через UI) -> устанавливаем value = новое значение.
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
    // Если хотим сохранить старое значение (например, при обычном обновлении графа без изменений)
    if (keepOldValue && oldState && oldState.type === "pool") {
      newValue = oldState.value;
    }
    // Если в данных узла есть явное value (из UI) – используем его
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
  private commitStore?: TreeStoreCommitCallback;
  private random: () => number;
  private prevNodesMap: Map<string, SimNode> = new Map(); // сохраняем предыдущие узлы
  private observers: SimulationObserver[] = [];
  private builder = new TreeBuilderService();
  private executor = new TreeExecutorService();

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
 * Синхронизирует значение пулов с их initialValue.
 * Вызывается перед построением дерева передачи на каждом шаге.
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
    // Сохраняем копию старых узлов перед обновлением графа
    const oldNodesMap = new Map(this.prevNodesMap);
    // Строим новый граф
    const newGraph = buildStateSnapshot(nodes, edges);
    // Обновляем состояния
    const newStates = new Map<string, NodeState>();

    for (const newNode of nodes) {
      const oldNode = oldNodesMap.get(newNode.id);
      const changed = hasNodeDataChanged(oldNode, newNode);
      const oldState = this.nodeStates.get(newNode.id);

      if (!oldState || changed) {
        // Новый узел или изменились данные – создаём состояние на основе новых данных
        newStates.set(newNode.id, updateNodeState(oldState, newNode, false));
      } else {
        // Данные не изменились – сохраняем текущее состояние
        newStates.set(newNode.id, oldState);
      }
    }

    // Обновляем поля
    this.graph = newGraph;
    this.nodeStates = newStates;
    // Сохраняем текущие узлы для следующего сравнения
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

  private getBehaviorContext(): NodeBehaviorEngineContext {
    return {
      getNode: (id) => this.getNode(id),
      getNodeState: (id) => this.getNodeState(id),
      setNodeState: (id, state) => this.setNodeState(id, state),
      commitNodePatch: (id, data) => this.commitNodePatch(id, data),
      pushEvent: (event) => this.pushEvent(event),
    };
  }

  collectRootTrees(): TransferTreeNode[] {
    const ctx: TreeBuildContext = {
      graph: this.graph,
      nodeStates: this.nodeStates,
      time: this.time,
      random: this.random,
      commitStore: this.commitStore,
    };

    return this.builder.buildForest(ctx);
  }

  step(): StepResult {
    const trees = this.collectRootTrees();
    const groups = this.builder.groupTrees(trees);

    return {
      trees,
      groups,
      processedTrees: trees.length,
      events: [],
      time: this.time,
    };
  }

  consumeEvents(): TreeCommitEvent[] {
    const events = [...this.pendingEvents];
    this.pendingEvents = [];
    return events;
  }

  advanceTime(): void {
    this.time += 1;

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
        this.commitStore?.(node.id, {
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
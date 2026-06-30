import { StateCreator } from "zustand";
import { StructType } from "shared";
import {
  Node,
  Edge,
  NodeChange,
  applyNodeChanges,
  XYPosition,
  addEdge,
} from "@xyflow/react";
import { nanoid } from "nanoid/non-secure";
import { StateType } from "@shared-types/node-details-types";
import { Operator, Scope, ValueMode } from "shared";
import { NodeCreatorRegistry } from "../../features/nodes/factories/node-creator.registry";

export interface NodeSlice {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: (changes: NodeChange[]) => void;
  addNode: (struct: StructType, position?: { x: number; y: number }) => void;
  addNodes: (payload: Node | Node[]) => void
  setNodes: (payload: Node[] | ((nodes: Node[]) => Node[])) => void;
  deleteNode: (id: string) => void;
  getNode: (id: string) => Node | undefined;
  getNodes: () => Node[];
  setNodeName: (id: string, name: string) => void;
  setNodeLabel: (id: string, count: number) => void;
  updateNodeData: (nodeId: string, newData: Record<string, unknown>) => void;
  updateNodesData: (updates: Array<{ nodeId: string; newData: Record<string, unknown> }>) => void;
  createChildPool: (
    parentEntityId: string,
    entityName: string,
    expanded: boolean,
    stateData: StateType,
    position: XYPosition,
  ) => void;
  addEventSubgraph: (
    params: {
      eventName: string;
      operator: Operator;
      targetEntityId: string | null;      // для target scope – id целевой Entity
      targetStateId: string | null;       // id состояния в целевой Entity
      stateScope: Scope;
      valueMode: ValueMode;
      literalValue?: number;
      valueStateScope?: Scope;
      valueStateId?: string | null;
    },
    parentEntityId: string,               // id текущей Entity (где добавляется событие)
    basePosition: XYPosition              // позиция, относительно которой размещать узлы
  ) => void;
  updateNodePosition: (nodeId: string, position: XYPosition) => void;
  updateNodes: (
    updates: { id: string; position?: XYPosition; data?: Record<string, unknown> }[],
  ) => void;
  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => void;
  clearDeadlockHighlight: () => void;
  applyLouvainClustering: (clusterColors: Record<string, string>) => void;
  clearLouvainClustering: () => void;
  highlightVerificationPath: (nodeIds: string[], edgeIds: string[]) => void;
  clearVerificationHighlight: () => void;
}

export const createNodeSlice: StateCreator<NodeSlice> = (set, get, api) => ({
  nodes: [],
  edges: [],
  addNodes: (payload: Node | Node[]) => {
    console.log("🟢 GLOBAL addNodes called", payload);
    const newNodes = Array.isArray(payload) ? payload : [payload];
    set((state) => ({
      nodes: [...state.nodes, ...newNodes],
    }));
  },
  setNodes: (updater) =>{
    console.log("🔴 GLOBAL setNodes called", updater);
    set((state) => ({
      nodes: typeof updater === "function" ? updater(state.nodes) : updater,
    }))},

  onNodesChange: (changes) =>
    set((state) => {
      const newNodes = applyNodeChanges(changes, state.nodes);
      const positionChanged = changes.some(c => c.type === 'position' && c.position);
      
      if (positionChanged) {
        let edgesUpdated = false;
        const newEdges = state.edges.map(edge => {
          const sourceNode = newNodes.find(n => n.id === edge.source);
          const targetNode = newNodes.find(n => n.id === edge.target);
          
          if (sourceNode && targetNode) {
            const dx = (targetNode.position.x) - (sourceNode.position.x);
            const dy = (targetNode.position.y) - (sourceNode.position.y);
            
            let sourceHandle = edge.sourceHandle;
            let targetHandle = edge.targetHandle;
            
            if (Math.abs(dx) > Math.abs(dy)) {
              sourceHandle = dx > 0 ? 'right' : 'left';
              targetHandle = dx > 0 ? 'left' : 'right';
            } else {
              sourceHandle = dy > 0 ? 'bottom' : 'top';
              targetHandle = dy > 0 ? 'top' : 'bottom';
            }
            
            if (edge.sourceHandle !== sourceHandle || edge.targetHandle !== targetHandle) {
              edgesUpdated = true;
              return { ...edge, sourceHandle, targetHandle };
            }
          }
          return edge;
        });
        
        if (edgesUpdated) {
          return { nodes: newNodes, edges: newEdges };
        }
      }

      return { nodes: newNodes };
    }),

  deleteNode: (id) => {
    set((state) => ({
      nodes: state.nodes.filter((node) => node.id !== id),
      edges: state.edges.filter(
        (edge) => edge.source !== id && edge.target !== id,
      ),
    }));
  },

  getNode: (id) => {
    return get().nodes.find((node) => node.id === id);
  },

  getNodes: () => get().nodes,

  updateNodeData: (nodeId, newData) => {
    console.log("🔍 updateNodeData called for", nodeId, "with", newData);
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== nodeId) return node;

        const isPool = node.type === "poolNode" || node.data?.struct === "pool";
        const syncedData = { ...newData };
        
        if (isPool) {
          if (syncedData.value !== undefined) {
            syncedData.label = String(syncedData.value);
          } else if (syncedData.initialValue !== undefined) {
            syncedData.value = syncedData.initialValue;
            syncedData.label = String(syncedData.initialValue);
          } else if (syncedData.label !== undefined) {
            const num = Number(syncedData.label);
            if (!isNaN(num)) {
              syncedData.value = num;
            }
          }
        }

        // Check if any value in syncedData is different from current data
        let hasChanges = false;
        for (const key in syncedData) {
          if (node.data[key] !== syncedData[key]) {
            hasChanges = true;
            break;
          }
        }
        if (!hasChanges) return node; // no changes, return same object
        return { ...node, data: { ...node.data, ...syncedData } };
      }),
    }));
  },

  updateNodesData: (updates) => {
    set((state) => {
      let changed = false;
      const newNodes = state.nodes.map((node) => {
        const update = updates.find((u) => u.nodeId === node.id);
        if (!update) return node;

        const isPool = node.type === "poolNode" || node.data?.struct === "pool";
        const syncedData = { ...update.newData };
        
        if (isPool) {
          if (syncedData.value !== undefined) {
            syncedData.label = String(syncedData.value);
          } else if (syncedData.initialValue !== undefined) {
            syncedData.value = syncedData.initialValue;
            syncedData.label = String(syncedData.initialValue);
          } else if (syncedData.label !== undefined) {
            const num = Number(syncedData.label);
            if (!isNaN(num)) {
              syncedData.value = num;
            }
          }
        }

        let hasChanges = false;
        for (const key in syncedData) {
          if (node.data[key] !== syncedData[key]) {
            hasChanges = true;
            break;
          }
        }
        if (!hasChanges) return node;
        changed = true;
        return { ...node, data: { ...node.data, ...syncedData } };
      });
      return changed ? { nodes: newNodes } : {};
    });
  },

  setNodeLabel: (id, count) => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        if (node.id !== id) return node;
        const isPool = node.type === "poolNode" || node.data?.struct === "pool";
        if (isPool) {
          return {
            ...node,
            data: {
              ...node.data,
              label: String(count),
              value: count,
            },
          };
        }
        return { ...node, data: { ...node.data, label: count } };
      }),
    }));
  },

  setNodeName: (id, name) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, name: name } } : node,
      ),
    }));
  },

  addNode: (struct, position?) => {
    const id = nanoid();
    const pos = position ?? {
      x: (Math.random() * window.innerWidth) / 2,
      y: (Math.random() * window.innerHeight) / 2,
    };

    const registry = NodeCreatorRegistry.getInstance();
    const newNode = registry.createNode(struct, id, pos);

    set({ nodes: [...get().nodes, newNode] });
  },
  createChildPool: (entityId, entityName, expanded, state, position) => {
    const fullName = `${entityName}.${state.name}`;
    const newPool: Node = {
      id: nanoid(),
      type: "poolNode",
      position,
      parentId: entityId, // устанавливаем родителя
      extent: "parent", // ограничиваем движение внутри родителя
      data: {
        struct: StructType.Pool,
        label: "0",
        name: fullName,
        type: state.type,
        range: state.range,
        enumValues: state.enumValues,
        listType: state.listType,
        maxItems: state.maxItems ?? 5,
        initialValue: state.initialValue ?? 0,
        value: state.initialValue ?? 0,
        const: false,
        hidden: !expanded,
        parentEntityId: entityId,
        stateId: state.id,
      },
    };
    console.log("Creating child pool with id:", newPool.id);
    console.log("Creating child pool with data:", newPool.data);
    set((state) => ({
      nodes: [...state.nodes, newPool],
    }));
  },
  addEventSubgraph: (params, parentEntityId, basePosition) => {
    const {
      eventName,
      operator,
      targetEntityId,
      targetStateId,
      stateScope,
      valueMode,
      literalValue,
      valueStateScope,
      valueStateId,
    } = params;

    const { addNodes, addEdge, getNode, nodes } = get() as NodeSlice & { addEdge: (edge: Edge) => void };

    const sourceNodeId = nanoid();
    const sourceNode: Node = {
      id: sourceNodeId,
      type: 'sourceNode',
      position: { x: basePosition.x, y: basePosition.y },
      data: {
        struct: StructType.Source,
        name: eventName,
        label: '0',
        distributionType: 'deterministic',
        triggerEvent: '',
      },
    };

    // Определяем целевой узел (куда ведёт ребро)
    let targetNodeId: string | null = null;
    let targetNodeType: string | null = null;
    let targetNodeData: Record<string, unknown> | null = null;

    if (stateScope === 'self') {
      // Для self – создаём ReferenceNode на своё состояние (pool)
      targetNodeId = nanoid();
      targetNodeType = 'referenceNode';
      targetNodeData = {
        struct: StructType.Pool,
        targetNodeId: targetStateId,          // id состояния (PoolNode) внутри текущей Entity
        targetNodeName: `ref_${eventName}`,
        label: `→ ${eventName}`,
        name: `ref_${eventName}`,
      };
    } else if (stateScope === 'target' && targetEntityId && targetStateId) {
      // Сначала копируем целевую Entity, чтобы получить независимый экземпляр
      const targetEntity = get().getNode(targetEntityId);
      if (!targetEntity || targetEntity.type !== 'entityNode') return;

      // Создаём копию целевой Entity (глубокое копирование узлов и состояний)
      const copiedEntityId = nanoid();
      const copiedEntity: Node = {
        id: copiedEntityId,
        type: 'entityNode',
        position: { x: basePosition.x + 200, y: basePosition.y },
        data: {
          ...targetEntity.data,
          name: `${targetEntity.data.name}_copy_${eventName}`,
          states: (targetEntity.data.states as StateType[] | undefined)?.map((s) => ({
            ...s,
            id: nanoid(),
          })) || [],
          events: [],
          expanded: false,
        },
      };

      // Находим скопированное состояние, соответствующее targetStateId
      const originalState = (targetEntity.data.states as StateType[] | undefined)?.find((s) => s.id === targetStateId);
      const copiedStateId = (copiedEntity.data.states as StateType[] | undefined)?.find((s) => s.name === originalState?.name)?.id;
      if (!copiedStateId) return;

      // Создаём ReferenceNode на скопированное состояние
      targetNodeId = nanoid();
      targetNodeType = 'referenceNode';
      targetNodeData = {
        struct: StructType.Pool,
        targetNodeId: copiedStateId,
        targetNodeName: `ref_${eventName}`,
        label: `→ ${eventName}`,
        name: `ref_${eventName}`,
      };

      // Добавляем скопированную Entity на канвас
      addNodes(copiedEntity);
    }

    if (!targetNodeId || !targetNodeData) return;

    const targetNode: Node = {
      id: targetNodeId,
      type: targetNodeType!,
      position: { x: basePosition.x + 150, y: basePosition.y },
      data: targetNodeData,
    };

    // Создаём ребро между Source и целевым узлом
    const edgeId = nanoid();
    const edge = {
      id: edgeId,
      source: sourceNodeId,
      target: targetNodeId,
      type: 'positionable-edge',
      style: { stroke: operator === '+' ? '#000' : '#00f', strokeWidth: 2 },
      data: {
        edgeBlock: operator === '+' ? 'resource' : 'trigger',
        edgeSubtype: 'default',
        type: 'bezier',
        positionHandlers: [],
        toBeDeleted: false,
      },
    };

    // Если значение задано через литерал или состояние, то создаём Consumer и связываем его с целевым узлом
    let consumerNodeId: string | null = null;
    let consumerEdgeId: string | null = null;

    if (valueMode === 'literal' && literalValue !== undefined) {
      // Создаём Consumer
      consumerNodeId = nanoid();
      const consumerNode: Node = {
        id: consumerNodeId,
        type: 'consumerNode',
        position: { x: basePosition.x + 300, y: basePosition.y },
        data: {
          struct: StructType.Consumer,
          name: `${eventName}_consumer`,
          label: '0',
        },
      };
      addNodes(consumerNode);

      // Ребро от целевого узла к Consumer (ресурсное) с объемом literalValue
      consumerEdgeId = nanoid();
      const consumerEdge = {
        id: consumerEdgeId,
        source: targetNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#000', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'default',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
          value: literalValue,
        },
      };
      addEdge(consumerEdge);
    } else if (valueMode === 'state' && valueStateId) {
      // Значение берётся из состояния другой сущности – создаём модификатор
      // Сначала определяем, нужно ли создавать ReferenceNode для источника значения
      let valueSourceNodeId: string;
      if (valueStateScope === 'self') {
        // Источник – состояние текущей Entity (уже существует)
        valueSourceNodeId = valueStateId;
      } else if (valueStateScope === 'target' && targetEntityId) {
        // Источник – состояние скопированной целевой Entity (нужно создать ReferenceNode)
        const targetEntityCopy = get().nodes.find(n => n.type === 'entityNode' && (n.data.name as string).includes(`_copy_${eventName}`));
        const copiedStateId = (targetEntityCopy?.data.states as StateType[] | undefined)?.find((s) => s.id === valueStateId)?.id;
        if (!copiedStateId) return;

        const valueRefNodeId = nanoid();
        const valueRefNode: Node = {
          id: valueRefNodeId,
          type: 'referenceNode',
          position: { x: basePosition.x + 300, y: basePosition.y + 80 },
          data: {
            struct: StructType.Pool,
            targetNodeId: copiedStateId,
            targetNodeName: `value_ref_${eventName}`,
            label: `val_${eventName}`,
            name: `val_${eventName}`,
          },
        };
        addNodes(valueRefNode);
        valueSourceNodeId = valueRefNodeId;
      } else {
        return;
      }

      // Создаём Consumer
      consumerNodeId = nanoid();
      const consumerNode: Node = {
        id: consumerNodeId,
        type: 'consumerNode',
        position: { x: basePosition.x + 300, y: basePosition.y },
        data: {
          struct: StructType.Consumer,
          name: `${eventName}_consumer`,
          label: '0',
        },
      };
      addNodes(consumerNode);

      // Создаём модификатор от источника значения к Consumer
      const modifierEdgeId = nanoid();
      const modifierEdge = {
        id: modifierEdgeId,
        source: valueSourceNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#f97316', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'modifier',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
        },
      };
      addEdge(modifierEdge);

      // Ребро от целевого узла события к Consumer (ресурсное) с начальным объемом 1
      consumerEdgeId = nanoid();
      const consumerEdge = {
        id: consumerEdgeId,
        source: targetNodeId,
        target: consumerNodeId,
        type: 'positionable-edge',
        style: { stroke: '#000', strokeWidth: 2 },
        data: {
          edgeBlock: 'resource',
          edgeSubtype: 'default',
          type: 'bezier',
          positionHandlers: [],
          toBeDeleted: false,
          value: 1,
        },
      };
      addEdge(consumerEdge);
    }

    // Добавляем Source, целевой узел и основное ребро
    addNodes([sourceNode, targetNode]);
    addEdge(edge);
  },

  updateNodePosition: (nodeId, position) => {
    set((state) => ({
      nodes: state.nodes.map((node) =>
        node.id === nodeId ? { ...node, position } : node,
      ),
    }));
  },

  updateNodes: (updates) => {
    set((state) => ({
      nodes: state.nodes.map((node) => {
        const update = updates.find((u) => u.id === node.id);
        if (update) {
          return {
            ...node,
            ...(update.position !== undefined && { position: update.position }),
            ...(update.data !== undefined && {
              data: { ...node.data, ...update.data },
            }),
          };
        }
        return node;
      }),
    }));
  },

  applyDeadlockHighlight: (deadlockedNodeIds: string[], deadlockedEdgeIds: string[]) => {
    const nodeSet = new Set(deadlockedNodeIds);
    const edgeSet = new Set(deadlockedEdgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          deadlocked: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          deadlocked: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearDeadlockHighlight: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          deadlocked: false,
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          deadlocked: false,
        },
      })),
    }));
  },

  applyLouvainClustering: (clusterColors: Record<string, string>) => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          clusterColor: clusterColors[node.id] || null,
        },
      })),
    }));
  },

  clearLouvainClustering: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          clusterColor: null,
        },
      })),
    }));
  },

  highlightVerificationPath: (nodeIds, edgeIds) => {
    const nodeSet = new Set(nodeIds);
    const edgeSet = new Set(edgeIds);
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlighted: nodeSet.has(node.id),
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          highlighted: edgeSet.has(edge.id),
        },
      })),
    }));
  },

  clearVerificationHighlight: () => {
    set((state) => ({
      nodes: state.nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          highlighted: false,
        },
      })),
      edges: state.edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          highlighted: false,
        },
      })),
    }));
  },
});

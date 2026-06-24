import { SimNode, SimEdge } from '../../simulation/core/types';
import { Node, Edge } from '@xyflow/react';

export function createMockSourceToPoolGraph(): { nodes: SimNode[]; edges: SimEdge[] } {
  return {
    nodes: [
      {
        id: 'src1',
        type: 'source',
        data: { name: 'GoldSource', generationRate: 4 },
      },
      {
        id: 'pool1',
        type: 'pool',
        data: { name: 'GoldPool', initialValue: 10, capacity: 100 },
      },
    ],
    edges: [
      {
        id: 'edge1',
        source: 'src1',
        target: 'pool1',
        data: { value: 2 },
      },
    ],
  };
}

export function createMockReactGraph(): { nodes: Node[]; edges: Edge[] } {
  return {
    nodes: [
      {
        id: 'node1',
        position: { x: 0, y: 0 },
        data: { name: 'Node 1', label: 'Node 1' },
      },
      {
        id: 'node2',
        position: { x: 100, y: 100 },
        data: { name: 'Node 2', label: 'Node 2' },
      },
    ],
    edges: [
      {
        id: 'edge12',
        source: 'node1',
        target: 'node2',
      },
    ],
  };
}

export function createCyclicDeadlockGraph(): { nodes: Node[]; edges: Edge[] } {
  return {
    nodes: [
      {
        id: 'node1',
        position: { x: 0, y: 0 },
        data: { name: 'Node 1', label: 'Node 1' },
      },
      {
        id: 'node2',
        position: { x: 100, y: 100 },
        data: { name: 'Node 2', label: 'Node 2' },
      },
    ],
    edges: [
      {
        id: 'edge12',
        source: 'node1',
        target: 'node2',
      },
      {
        id: 'edge21',
        source: 'node2',
        target: 'node1',
      },
    ],
  };
}

export function createScenarioDSL(): string {
  return `
    state Start {
      choice "Accept" -> Active;
      choice "Refuse" -> End;
    }
    state Active {
      choice "Complete" -> End;
    }
    state End {}
  `;
}

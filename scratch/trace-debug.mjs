import { evaluateEdgeCondition } from './packages/simulation-engine/dist/core/edge-strategies/condition-utils.js';
import fs from 'fs';
import path from 'path';

const graphPath = path.resolve('tula-graph-2026-07-17-fixed.json');
const graphContent = fs.readFileSync(graphPath, 'utf8');
const graph = JSON.parse(graphContent);

const nodeStates = new Map();
nodeStates.set('GHBZ8LKTPjLmOKn7xlBkj', { type: 'pool', value: 1 }); // CHECK_POOL
nodeStates.set('-gsml_FLitZVYoEWjLxEW', { type: 'pool', value: 16 }); // TRIALS_POOL
nodeStates.set('08_eWd65K84lCjT4Y4T_x', { type: 'pool', value: 1 }); // RESOURCE_POOL
nodeStates.set('k2o0rIeR_wUqZ7lW7oA6f', { type: 'pool', value: 0 }); // A_HOLDING_POOL
nodeStates.set('qL0sZ7T4U8K9P_oQ2vD5k', { type: 'pool', value: 0 }); // B_HOLDING_POOL

const checkPool = graph.nodes.find(n => n.data.name === 'CHECK_POOL');
const edges = graph.edges.filter(e => e.source === checkPool.id);

const contextWrapper = {
  getNodeState: (id) => nodeStates.get(id),
  getNodesByName: (name) => {
    const nodes = Array.from(graph.nodes)
      .filter((n) => n.data?.name === name)
      .map((n) => ({ id: n.id, state: nodeStates.get(n.id) }));
    console.log(`Lookup ${name}: found ${nodes.length} nodes, state:`, nodes[0]?.state);
    return nodes;
  },
};

for (const edge of edges) {
  console.log(`\nEvaluating: ${edge.data.conditionValue}`);
  const result = evaluateEdgeCondition(edge, 1, 'pool', contextWrapper);
  console.log(`Result: ${result}`);
}

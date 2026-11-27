const fs = require('fs');
const { TreeBasedEngine } = require('./packages/simulation-engine/dist/tree/tree-engine.js');
const graph = JSON.parse(fs.readFileSync('./video.json', 'utf8'));
const engine = new TreeBasedEngine(graph.nodes, graph.edges);

// Set Ac_a to 1 (SIG_ACQUIRE_A is XcM344wrklRdxJ9T2RuDf)
engine.setNodeState('XcM344wrklRdxJ9T2RuDf', { type: 'pool', value: 1 });
// Set RESOURCE_POOL to 10
engine.setNodeState('r-pjcimUJICD1Rvq6jnxl', { type: 'pool', value: 10 }); 

const res = engine.step({ parameters: graph.parameters });
console.log(JSON.stringify(res.trees, null, 2));

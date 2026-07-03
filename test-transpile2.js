const fs = require('fs');
const { transpileToPRISM } = require('./packages/verification-engine/src/transpilers/prism.ts');
// Create dummy data
const nodes = [
  { id: "s1", type: "sourceNode", data: { struct: "source" } },
  { id: "p1", type: "poolNode", data: { name: "coins", struct: "pool", range: [0, 100], initialValue: 5 } },
  { id: "p2", type: "poolNode", data: { name: "gems", struct: "pool", range: [0, 50], initialValue: 0 } },
  { id: "d1", type: "poolNode", data: { struct: "pool", name: "drain", range: [0, 999] } }
];
const edges = [
  { id: "e1", source: "s1", target: "p1", data: { value: 4, probability: 0.8 } },
  { id: "e2", source: "p1", target: "d1", data: { value: "gems * 2" } },
  { id: "e3", source: "p1", target: "p2", data: { value: 1 } }
];
try {
  console.log(transpileToPRISM(nodes, edges, "P>=0.9 [ F coins > 20 ]"));
} catch(e) {
  console.error(e);
}

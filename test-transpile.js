const fs = require('fs');
const { transpileToPRISM } = require('./packages/verification-engine/dist/transpilers/prism.js');
const payload = {
  "nodes": [
    {
      "id": "VdxMyyJ_X0yv1CW-2d4Ck",
      "type": "sourceNode",
      "data": { "name": "", "struct": "Source" }
    },
    {
      "id": "vOzVmzyL9eBmxr9OkLFa0",
      "type": "poolNode",
      "data": { "name": "coins", "type": "int", "range": [0, 100], "value": 0, "struct": "Pool", "initialValue": 0 }
    }
  ],
  "edges": [
    {
      "source": "VdxMyyJ_X0yv1CW-2d4Ck",
      "target": "vOzVmzyL9eBmxr9OkLFa0",
      "data": { "value": 4 }
    }
  ],
  "formula": "P>=0.9 [ F \"coins\" > 20 ]"
};
const code = transpileToPRISM(payload.nodes, payload.edges, payload.formula);
console.log(code);

import { TreeBasedEngine } from "./dist/tree/tree-engine.js";

const nodes = [ 
  { id: "s1", type: "sourceNode", data: { struct: "Source", distributionType: "temporal", startTurn: 0, interval: 1 } }, 
  { id: "t1", type: "triggerNode", data: { struct: "Trigger" } }, 
  { id: "s2", type: "sourceNode", data: { struct: "Source", distributionType: "deterministic" } }, 
  { id: "p1", type: "poolNode", data: { struct: "Pool", value: 0 } },
  { id: "p2", type: "poolNode", data: { struct: "Pool", value: 0 } }
]; 
const edges = [ 
  { id: "e1", source: "s1", target: "t1", data: { edgeBlock: "trigger" } }, 
  { id: "e2", source: "t1", target: "s2", data: { edgeBlock: "trigger" } }, 
  { id: "e3", source: "s2", target: "p1", data: { edgeBlock: "resource", value: 1 } },
  { id: "e4", source: "s2", target: "p2", data: { edgeBlock: "resource", value: 1 } } 
]; 

const engine = new TreeBasedEngine(nodes, edges); 
for(let i=0; i<3; i++){
  const step = engine.step(); 
  engine.executeTrees(step.trees); 
  console.log(`Step ${i+1}:`, JSON.stringify(step.trees.map(t => t.children), null, 2));
}

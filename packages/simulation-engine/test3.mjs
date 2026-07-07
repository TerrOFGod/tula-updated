import { TreeBasedEngine } from "./dist/tree/tree-engine.js";

for (let i = 0; i < 3; i++) {
  const nodes = [ 
    { id: "s1", type: "sourceNode", data: { struct: "Source", distributionType: "temporal", startTurn: 0, interval: 1 } }, 
    { id: "t1", type: "triggerNode", data: { struct: "Trigger", triggerEvent: "s2" } }, 
    { id: "s2", type: "sourceNode", data: { struct: "Source", distributionType: "deterministic", triggerEvent: "gen" } }, 
    { id: "p1", type: "poolNode", data: { struct: "Pool", value: i * 2, initialValue: 0 } } 
  ]; 
  const edges = [ 
    { id: "e1", source: "s1", target: "t1", data: { edgeBlock: "trigger" } }, 
    { id: "e3", source: "s2", target: "p1", data: { edgeBlock: "resource", value: 1 } },
    { id: "e4", source: "s2", target: "p1", data: { edgeBlock: "resource", value: 1 } } 
  ]; 

  const engine = new TreeBasedEngine(nodes, edges); 
  const step = engine.step(); 
  engine.executeTrees(step.trees); 
  console.log(`Step ${i+1} trees:`, JSON.stringify(step.trees.map(t => t.children), null, 2));
}

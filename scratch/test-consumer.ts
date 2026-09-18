import { TreeBasedEngine } from "d:/VTTrofimchuk/other/tula-updated/packages/simulation-engine/src/tree/tree-engine";

const nodes = [
  { id: "source1", type: "sourceNode", data: { generationRate: 6, struct: "source", distributionType: "temporal" } },
  { id: "pool1", type: "poolNode", data: { value: 0, struct: "pool" } },
  { id: "consumer1", type: "consumerNode", data: { struct: "consumer" } }
];

const edges = [
  { id: "edge1", source: "source1", target: "pool1", data: { value: 5 } },
  { id: "edge2", source: "pool1", target: "consumer1", data: { value: 1 } }
];

const engine = new TreeBasedEngine(nodes as any, edges as any);
const plan = engine.step();
console.log(JSON.stringify(plan.trees, null, 2));

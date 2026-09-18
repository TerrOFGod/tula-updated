import { TreeBasedEngine } from "d:/VTTrofimchuk/other/tula-updated/packages/simulation-engine/src/tree/tree-engine";

const nodes = [
  { id: "source1", type: "sourceNode", data: { generationRate: 6, struct: "source", distributionType: "temporal" } },
  { id: "pool1", type: "poolNode", data: { value: 0, struct: "pool" } },
  { id: "consumer1", type: "consumerNode", data: { struct: "consumer" } }
];

const edges = [
  { id: "edge1", source: "source1", target: "pool1", data: { value: 6 } },
  { id: "edge2", source: "pool1", target: "consumer1", data: { value: 1 } }
];

const engine = new TreeBasedEngine(nodes as any, edges as any);
const plan = engine.step({ nodes: nodes as any, edges: edges as any, mode: 'micro' });
engine.executeTrees(plan.trees);

let pending = plan.pendingTasks || [];
let microSteps = 1;
while (pending.length > 0 && microSteps < 20) {
  const stepResult = engine.step({ nodes: nodes as any, edges: edges as any, mode: 'micro', pendingTasks: pending });
  engine.executeTrees(stepResult.trees);
  pending = stepResult.pendingTasks || [];
  microSteps++;
}

const state: any = engine.getNodeState("pool1");
console.log("Pool value after 1 tick:", state.value);
console.log("Microsteps run:", microSteps);

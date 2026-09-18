import { TreeBasedEngine } from "d:/VTTrofimchuk/other/tula-updated/packages/simulation-engine/src/tree/tree-engine";

let nodes: any = [
  { id: "source1", type: "sourceNode", data: { generationRate: 6, struct: "source", distributionType: "temporal", startTurn: 0, interval: 1 } },
  { id: "pool1", type: "poolNode", data: { value: 0, struct: "pool" } },
  { id: "consumer1", type: "consumerNode", data: { struct: "consumer" } }
];

let edges: any = [
  { id: "edge1", source: "source1", target: "pool1", data: { value: 6 } },
  { id: "edge2", source: "pool1", target: "consumer1", data: { value: 1 } }
];

let pendingTasks: any[] = [];
let totalMicroSteps = 0;

for (let turn = 0; turn < 1; turn++) {
  // UI turn loop (up to 20 microsteps)
  for (let micro = 0; micro < 20; micro++) {
    const engine = new TreeBasedEngine(nodes, edges, {
      commitStore: (nodeId, data) => {
        const node = nodes.find((n: any) => n.id === nodeId);
        if (node) {
          node.data = { ...node.data, ...data };
        }
      }
    });

    const stepResult = engine.step({ nodes, edges, mode: 'micro', pendingTasks });
    if (stepResult.trees.length > 0) {
      engine.executeTrees(stepResult.trees);
    }
    pendingTasks = stepResult.pendingTasks || [];
    totalMicroSteps++;

    if (pendingTasks.length === 0) break;
  }
}

console.log("Pool value after UI loop:", nodes.find((n: any) => n.id === "pool1").data.value);
console.log("Microsteps run:", totalMicroSteps);

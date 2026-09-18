import { TreeBasedEngine } from "d:/VTTrofimchuk/other/tula-updated/packages/simulation-engine/src/tree/tree-engine";

function printSteps(e1: number, e2: number) {
  const nodes = [
    { id: "source1", type: "sourceNode", data: { generationRate: 6, struct: "source", distributionType: "temporal" } },
    { id: "pool1", type: "poolNode", data: { value: 0, struct: "pool" } },
    { id: "consumer1", type: "consumerNode", data: { struct: "consumer" } }
  ];

  const edges = [
    { id: "edge1", source: "source1", target: "pool1", data: { value: e1 } },
    { id: "edge2", source: "pool1", target: "consumer1", data: { value: e2 } }
  ];

  const engine = new TreeBasedEngine(nodes as any, edges as any);
  console.log(`\n--- ${e1} and ${e2} ---`);
  let poolVal = 0;
  for (let s = 1; s <= 10; s++) {
    let pending: any[] = [];
    do {
      const stepResult = engine.step({ mode: 'micro', pendingTasks: pending } as any);
      engine.executeTrees(stepResult.trees);
      pending = stepResult.pendingTasks || [];
    } while (pending.length > 0);
    
    engine.advanceTime();
    poolVal = (engine.getNodeState("pool1") as any).value;
    console.log(`Step ${s}: poolVal = ${poolVal}`);
  }
}

printSteps(5, 1);
printSteps(6, 1);

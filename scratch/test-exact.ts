import { FitnessEvaluator } from "d:/VTTrofimchuk/other/tula-updated/packages/backend/src/modules/balance/domain/services/fitness-evaluator";
import { GeneticOptimizer } from "d:/VTTrofimchuk/other/tula-updated/packages/backend/src/modules/balance/domain/services/genetic-optimizer";

class MockEngine {
  constructor(public nodes: any[], public edges: any[]) {}
  state: any = { "pool1": { type: "pool", value: 1 } };
  
  getNodeState(id: string) {
    return this.state[id];
  }
  
  step() {
    const e1 = Math.round(this.edges.find((e: any) => e.id === "edge1").data.value);
    const e2 = Math.round(this.edges.find((e: any) => e.id === "edge2").data.value);
    this.state["pool1"].value += (e1 - e2);
    return { trees: [] };
  }
  
  executeTrees() {}
  advanceTime() {}
}

class DummyFactory {
  create(nodes: any[], edges: any[]) {
    return new MockEngine(nodes, edges);
  }
}

const factory = new DummyFactory();
const evaluator = new FitnessEvaluator(factory as any);
const optimizer = new GeneticOptimizer(evaluator);

const nodes = [
  { id: "source1", type: "sourceNode", data: { generationRate: 1 } },
  { id: "pool1", type: "poolNode", data: { value: 1 } },
  { id: "consumer1", type: "consumerNode", data: {} }
];

const edges = [
  { id: "edge1", source: "source1", target: "pool1", data: { value: 5 } },
  { id: "edge2", source: "pool1", target: "consumer1", data: { value: 1 } }
];

const parameters: any[] = [
  { id: "edge1", type: "edge", min: 1, max: 20 },
  { id: "edge2", type: "edge", min: 1, max: 20 }
];

const targets: any[] = [
  { nodeId: "pool1", targetValue: 50, step: 10, weight: 1 }
];

(async () => {
  for (let i = 0; i < 10; i++) {
    const res = await optimizer.runEvolution({
      nodes, edges, parameters, targets, steps: 30, generations: 20, popSize: 12, offspringSize: 24
    });
    console.log(`RUN ${i}:`, res.bestParams, "FITNESS:", res.fitness);
  }
})();

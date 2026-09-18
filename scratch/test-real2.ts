import { FitnessEvaluator } from "d:/VTTrofimchuk/other/tula-updated/packages/backend/src/modules/balance/domain/services/fitness-evaluator";
import { GeneticOptimizer } from "d:/VTTrofimchuk/other/tula-updated/packages/backend/src/modules/balance/domain/services/genetic-optimizer";
import { TreeEngine } from "../../packages/simulation-engine/src/tree/tree-engine";

class DummyFactory {
  create(nodes: any[], edges: any[]) {
    return new TreeEngine({ nodes, edges } as any);
  }
}

const factory = new DummyFactory();
const evaluator = new FitnessEvaluator(factory as any);
const optimizer = new GeneticOptimizer(evaluator);

const nodes = [
  { id: "source1", type: "sourceNode", data: { generationRate: 1, struct: "source" } },
  { id: "pool1", type: "poolNode", data: { value: 1, struct: "pool" } },
  { id: "consumer1", type: "consumerNode", data: { struct: "consumer" } }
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

optimizer.runEvolution({
  nodes, edges, parameters, targets, steps: 30, generations: 50, popSize: 20, offspringSize: 40
}).then(res => {
  console.log("BEST PARAMS:", res.bestParams);
  console.log("FITNESS:", res.fitness);
});

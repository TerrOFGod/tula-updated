import { TreeBasedEngine } from '@tula/simulation-engine';
import { resolveEdgeValue } from '@tula/simulation-engine';
import { SimNode, SimEdge, PoolSimState, DelaySimState } from '@tula/shared-types';

describe("Simulation Engine & Edge Value Resolution", () => {
  describe("resolveEdgeValue", () => {
    it("should resolve literal edge values from editable source nodes", () => {
      const nodes: SimNode[] = [
        { id: "src1", type: "source", data: { name: "Generator", struct: "source" } },
        { id: "pool1", type: "pool", data: { struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "src1", target: "pool1", data: { value: 5 } }
      ];

      const val = resolveEdgeValue(edges[0], edges, nodes);
      expect(val).toBe(5);
    });

    it("should walk up the incoming edges to resolve value if source node is not editable", () => {
      const nodes: SimNode[] = [
        { id: "src1", type: "source", data: { struct: "source" } },
        { id: "gate1", type: "gate", data: {} },
        { id: "pool1", type: "pool", data: { struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "src1", target: "gate1", data: { value: 10 } },
        { id: "edge2", source: "gate1", target: "pool1", data: {} }
      ];

      const val = resolveEdgeValue(edges[1], edges, nodes);
      expect(val).toBe(10);
    });

    it("should break cycles and fallback to 1 during resolution", () => {
      const nodes: SimNode[] = [
        { id: "gate1", type: "gate", data: {} },
        { id: "gate2", type: "gate", data: {} }
      ];
      const edges: SimEdge[] = [
        { id: "edge1", source: "gate1", target: "gate2", data: {} },
        { id: "edge2", source: "gate2", target: "gate1", data: {} }
      ];

      const val = resolveEdgeValue(edges[0], edges, nodes);
      expect(val).toBe(1);
    });
  });

  describe("TreeBasedEngine Step Processing", () => {
    it("should execute transfer step from Source to Pool", () => {
      const nodes: SimNode[] = [
        { id: "src", type: "source", data: { generationRate: 10, struct: "source" } },
        { id: "pool", type: "pool", data: { initialValue: 0, struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "e1", source: "src", target: "pool", data: { value: 3 } }
      ];

      const engine = new TreeBasedEngine(nodes, edges);

      // Perform a step
      const stepResult = engine.step();
      expect(stepResult.trees.length).toBe(1);
      expect(stepResult.trees[0].amount).toBe(3);

      // Apply step effects sync
      const executeTree = (tree: any) => {
        if (!tree.skipWithdraw) {
          engine.withdrawUnit(tree.sourceId, tree.amount, tree.bufferEntryId);
        }
        engine.depositUnit(tree.targetId, tree.amount);
        engine.finalizeTree(tree);
      };
      stepResult.trees.forEach(executeTree);
      engine.advanceTime();

      const poolState = engine.getNodeState("pool") as PoolSimState;
      expect(poolState).toBeDefined();
      expect(poolState.type).toBe("pool");
      expect(poolState.value).toBe(3);
    });

    it("should buffer and delay resources in Delay nodes", () => {
      const nodes: SimNode[] = [
        { id: "pool1", type: "pool", data: { initialValue: 10, struct: "pool" } },
        { id: "delay", type: "delay", data: { delaySteps: 2 } },
        { id: "pool2", type: "pool", data: { initialValue: 0, struct: "pool" } }
      ];
      const edges: SimEdge[] = [
        { id: "e1", source: "pool1", target: "delay", data: { value: 5 } },
        { id: "e2", source: "delay", target: "pool2", data: { value: 5 } }
      ];

      const engine = new TreeBasedEngine(nodes, edges);

      // Step 1: Transfer pool1 -> delay
      const r1 = engine.step();
      r1.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 1

      // Verify that pool1 value decreased and delay node buffered the amount
      const pool1State = engine.getNodeState("pool1") as PoolSimState;
      expect(pool1State.value).toBe(5);

      const delayState = engine.getNodeState("delay") as DelaySimState;
      expect(delayState.buffer.length).toBe(1);
      expect(delayState.buffer[0].amount).toBe(5);
      expect(delayState.buffer[0].remainingSteps).toBe(1);

      // Step 2: Time advances, delay decreases remainingSteps
      const r2 = engine.step();
      r2.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 2
      expect(delayState.buffer[0].remainingSteps).toBe(0);

      // Step 3: Delay releases units to pool2
      const r3 = engine.step();
      expect(r3.trees.length).toBe(1);
      expect(r3.trees[0].sourceId).toBe("delay");
      expect(r3.trees[0].targetId).toBe("pool2");

      r3.trees.forEach((t) => {
        engine.withdrawUnit(t.sourceId, t.amount, t.bufferEntryId);
        engine.depositUnit(t.targetId, t.amount);
        engine.finalizeTree(t);
      });
      engine.advanceTime(); // time = 3

      const pool2State = engine.getNodeState("pool2") as PoolSimState;
      expect(pool2State.value).toBe(5);
    });
  });
});

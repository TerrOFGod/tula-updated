import { detectDeadlocks } from "../deadlock/graph";
import { findSCCs } from "../deadlock/tarjan";
import { analyzeReachability } from "../scenario/reachability";
import { ScenarioGraph } from "../scenario/parser";
import { Node, Edge } from "@xyflow/react";

describe("Deadlock & Scenario Reachability Analysis", () => {
  describe("findSCCs (Tarjan)", () => {
    it("should identify a simple cycle of nodes", () => {
      const adj: Record<string, string[]> = {
        A: ["B"],
        B: ["C"],
        C: ["A"],
        D: []
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(1);
      expect(sccs[0]).toContain("A");
      expect(sccs[0]).toContain("B");
      expect(sccs[0]).toContain("C");
    });

    it("should identify multiple disjoint components", () => {
      const adj: Record<string, string[]> = {
        A: ["B"],
        B: ["A"],
        C: ["D"],
        D: ["C"]
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(2);
    });

    it("should recognize a self-loop as a cycle", () => {
      const adj: Record<string, string[]> = {
        A: ["A"]
      };

      const sccs = findSCCs(adj);
      expect(sccs.length).toBe(1);
      expect(sccs[0]).toEqual(["A"]);
    });
  });

  describe("detectDeadlocks (Visual Graph)", () => {
    it("should flag nodes and edges participating in a cycle", () => {
      const nodes = [
        { id: "node1", type: "poolNode", data: {} },
        { id: "node2", type: "poolNode", data: {} },
        { id: "node3", type: "poolNode", data: {} }
      ] as Node[];

      const edges = [
        { id: "e1", source: "node1", target: "node2" },
        { id: "e2", source: "node2", target: "node3" },
        { id: "e3", source: "node3", target: "node1" }
      ] as Edge[];

      const result = detectDeadlocks(nodes, edges);
      expect(result.cycles.length).toBe(1);
      expect(result.deadlockedNodeIds.has("node1")).toBe(true);
      expect(result.deadlockedNodeIds.has("node2")).toBe(true);
      expect(result.deadlockedNodeIds.has("node3")).toBe(true);
      expect(result.deadlockedEdgeIds.size).toBe(3);
    });

    it("should detect deadlock when reference nodes point to cycled nodes", () => {
      const nodes = [
        { id: "ref", type: "referenceNode", data: { targetNodeId: "cycle1" } },
        { id: "cycle1", type: "poolNode", data: {} },
        { id: "cycle2", type: "poolNode", data: {} }
      ] as Node[];

      const edges = [
        { id: "e1", source: "cycle1", target: "cycle2" },
        { id: "e2", source: "cycle2", target: "ref" }
      ] as Edge[];

      const result = detectDeadlocks(nodes, edges);
      expect(result.cycles.length).toBe(1);
      expect(result.deadlockedNodeIds.has("ref")).toBe(true);
      expect(result.deadlockedNodeIds.has("cycle1")).toBe(true);
      expect(result.deadlockedNodeIds.has("cycle2")).toBe(true);
    });
  });

  describe("analyzeReachability (Scenario Analysis)", () => {
    it("should determine reachable and unreachable states", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "StateA", text: "Go to A" }],
        StateA: [{ target: "StateB", text: "Go to B" }],
        StateB: [],
        OrphanState: []
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.reachableStates).toContain("Start");
      expect(report.reachableStates).toContain("StateA");
      expect(report.reachableStates).toContain("StateB");
      expect(report.unreachableStates).toContain("OrphanState");
    });

    it("should identify trap states (excluding win/lose/end endings)", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "Trap", text: "Go to Trap" }, { target: "WinGame", text: "Go to Win" }],
        Trap: [],
        WinGame: []
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.traps).toContain("Trap");
      expect(report.traps).not.toContain("WinGame");
    });

    it("should detect deadlocks (escapeless / absorbing cycles) in scenario paths", () => {
      const graph: ScenarioGraph = {
        Start: [{ target: "DeadlockA", text: "Go to DeadlockA" }],
        DeadlockA: [{ target: "DeadlockB", text: "Go to DeadlockB" }],
        DeadlockB: [{ target: "DeadlockA", text: "Go back to DeadlockA" }]
      };

      const report = analyzeReachability(graph, "Start");
      expect(report.deadlocks.length).toBe(1);
      expect(report.deadlocks[0]).toContain("DeadlockA");
      expect(report.deadlocks[0]).toContain("DeadlockB");
    });
  });
});

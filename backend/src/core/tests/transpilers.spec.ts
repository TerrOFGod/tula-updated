import { transpileToPromela } from "../verification/transpilers/promela";
import { transpileToSMV } from "../verification/transpilers/smv";
import { transpileToPRISM } from "../verification/transpilers/prism";
import { Node, Edge } from "@xyflow/react";

describe("Verification Transpilers", () => {
  const mockNodes = [
    {
      id: "pool1",
      type: "poolNode",
      position: { x: 0, y: 0 },
      data: { name: "GoldPool", initialValue: 50, value: 50 }
    },
    {
      id: "pool2",
      type: "poolNode",
      position: { x: 0, y: 0 },
      data: { name: "ManaPool", initialValue: 10, value: 10 }
    },
    {
      id: "ev1",
      type: "eventNode",
      position: { x: 0, y: 0 },
      data: { name: "LevelUp", requires: "GoldPool >= 100", effect: "ManaPool = ManaPool + 10" }
    }
  ] as Node[];

  const mockEdges = [
    {
      id: "e1",
      source: "pool1",
      target: "pool2",
      data: { value: 5 }
    }
  ] as Edge[];

  describe("transpileToPromela", () => {
    it("should generate valid Promela variables and structures", () => {
      const code = transpileToPromela(mockNodes, mockEdges);

      // Verify state pool variable declarations
      expect(code).toContain("int GoldPool = 50;");
      expect(code).toContain("int ManaPool = 10;");

      // Verify event tracker flags
      expect(code).toContain("bool event_LevelUp = false;");

      // Verify active proctype definition
      expect(code).toContain("active proctype game()");
      expect(code).toContain("GoldPool = GoldPool - 5;");
      expect(code).toContain("ManaPool = ManaPool + 5;");
    });
  });

  describe("transpileToSMV", () => {
    it("should generate valid SMV MODULE and VAR blocks", () => {
      const code = transpileToSMV(mockNodes, mockEdges);

      // Verify module definition
      expect(code).toContain("MODULE main");
      expect(code).toContain("VAR");
      expect(code).toContain("GoldPool :");
      expect(code).toContain("ManaPool :");

      // Verify transition rules
      expect(code).toContain("ASSIGN");
      expect(code).toContain("init(GoldPool) := 50;");
    });
  });

  describe("transpileToPRISM", () => {
    it("should generate valid PRISM module and transition constructs", () => {
      const code = transpileToPRISM(mockNodes, mockEdges);

      // Verify type
      expect(code).toContain("dtmc");
      expect(code).toContain("module game");

      // Verify variables
      expect(code).toContain("GoldPool : [0..100] init 50;");
      expect(code).toContain("ManaPool : [0..100] init 10;");
    });
  });
});

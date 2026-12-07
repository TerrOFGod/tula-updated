import type { Node, Edge } from "@xyflow/react";
import { buildEdgeResolveIndex, resolveEdgeValue } from "@tula/shared-utils";
import { createNameResolver } from "./name-resolver";

/**
 * Transpiles the visual game mechanics graph to UPPAAL XML-NTA format.
 * Focuses on TCTL temporal property verification.
 */
export function transpileToXMLNTA(nodes: Node[], edges: Edge[], formula?: string): string {
  const nodeMap = new Map<string, Node>(nodes.map((n) => [n.id, n]));
  const cleanName = createNameResolver(nodes, nodeMap);

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const delays = nodes.filter((n) => n.type === "delayNode" || n.data?.struct === "delay");

  const declParts: string[] = [];
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    declParts.push(`int ${varName} = ${initVal};\n`);
  });
  declParts.push(`clock t;\n`);

  const resolveIndex = buildEdgeResolveIndex(edges as any, nodes as any);
  const resolveCache = new Map<string, number>();

  const transitionParts: string[] = [];

  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const src = nodeMap.get(edge.source);
    const tgt = nodeMap.get(edge.target);
    if (!src || !tgt) continue;

    const srcName = cleanName(src.id);
    const tgtName = cleanName(tgt.id);

    if (src.type === "poolNode" && tgt.type === "poolNode") {
      const weight = resolveEdgeValue(edge as any, edges as any, nodes as any, new Set(), resolveCache, undefined, resolveIndex);
      transitionParts.push(
        `    <transition>\n      <source ref="id0"/>\n      <target ref="id0"/>\n      <label kind="guard">${srcName} &gt;= ${weight}</label>\n      <label kind="assignment">${srcName} = ${srcName} - ${weight}, ${tgtName} = ${tgtName} + ${weight}, t = 0</label>\n    </transition>\n`
      );
    }
  }

  // Handle Delays as timed transitions
  delays.forEach((delay) => {
    cleanName(delay.id);
    const steps = Number(delay.data?.delaySteps) || Number(delay.data?.delay) || 1;

    transitionParts.push(
      `    <transition>\n      <source ref="id0"/>\n      <target ref="id0"/>\n      <label kind="guard">t &gt;= ${steps}</label>\n      <label kind="assignment">t = 0</label>\n    </transition>\n`
    );
  });

  const decls = declParts.join("");
  const transitionsXml = transitionParts.join("");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE nta PUBLIC '-//Uppaal Team//DTD Flat System 1.1//EN' 'http://www.it.uu.se/research/group/darts/uppaal/flat-1_2.dtd'>
<nta>
  <declaration>
    // Global Declarations
    ${decls.trim().replace(/\n/g, "\n    ")}
  </declaration>
  <template>
    <name>GameTemplate</name>
    <declaration>
      // Local Declarations
    </declaration>
    <location id="id0" x="0" y="0">
      <name x="-10" y="-30">Init</name>
    </location>
    <init ref="id0"/>
    ${transitionsXml.trim()}
  </template>
  <system>
    // System definition
    Game = GameTemplate();
    system Game;
  </system>
  <queries>
    <query>
      <formula>${formula || "A[] not deadlock"}</formula>
      <comment>Temporal TCTL property</comment>
    </query>
  </queries>
</nta>`;

  return xml;
}

import { Node, Edge } from "@xyflow/react";
import { resolveEdgeValue } from '@tula/simulation-engine';

/**
 * Transpiles the visual game mechanics graph to UPPAAL XML-NTA format.
 * Focuses on TCTL temporal property verification.
 */
export function transpileToXMLNTA(nodes: Node[], edges: Edge[], formula?: string): string {
  const cleanName = (id: string) => {
    const node = nodes.find((n) => n.id === id);
    const rawName = node?.data?.name || node?.data?.label || id;
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }
    return name;
  };

  const pools = nodes.filter((n) => n.type === "poolNode" || n.data?.struct === "pool");
  const delays = nodes.filter((n) => n.type === "delayNode" || n.data?.struct === "delay");

  let decls = "";
  pools.forEach((pool) => {
    const varName = cleanName(pool.id);
    const initVal = pool.data?.initialValue ?? pool.data?.value ?? 0;
    decls += `int ${varName} = ${initVal};\n`;
  });
  decls += `clock t;\n`;

  let transitionsXml = "";
  let transCounter = 0;

  edges.forEach((edge) => {
    const src = nodes.find((n) => n.id === edge.source);
    const tgt = nodes.find((n) => n.id === edge.target);
    if (!src || !tgt) return;

    const srcName = cleanName(src.id);
    const tgtName = cleanName(tgt.id);
    const weight = resolveEdgeValue(edge, edges, nodes);

    if (src.type === "poolNode" && tgt.type === "poolNode") {
      transitionsXml += `    <transition>\n`;
      transitionsXml += `      <source ref="id0"/>\n`;
      transitionsXml += `      <target ref="id0"/>\n`;
      transitionsXml += `      <label kind="guard">${srcName} &gt;= ${weight}</label>\n`;
      transitionsXml += `      <label kind="assignment">${srcName} = ${srcName} - ${weight}, ${tgtName} = ${tgtName} + ${weight}, t = 0</label>\n`;
      transitionsXml += `    </transition>\n`;
      transCounter++;
    }
  });

  // Handle Delays as timed transitions
  delays.forEach((delay) => {
    const delayName = cleanName(delay.id);
    const steps = Number(delay.data?.delaySteps) || Number(delay.data?.delay) || 1;

    transitionsXml += `    <transition>\n`;
    transitionsXml += `      <source ref="id0"/>\n`;
    transitionsXml += `      <target ref="id0"/>\n`;
    transitionsXml += `      <label kind="guard">t &gt;= ${steps}</label>\n`;
    transitionsXml += `      <label kind="assignment">t = 0</label>\n`;
    transitionsXml += `    </transition>\n`;
    transCounter++;
  });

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

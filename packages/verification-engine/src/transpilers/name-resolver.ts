import type { Node } from "@xyflow/react";

export function createNameResolver(
  nodes: Node[],
  nodeMap?: Map<string, Node>
): (id: string) => string {
  const lookup = nodeMap ?? new Map(nodes.map((n) => [n.id, n]));
  const nameMap = new Map<string, string>();
  const usedNames = new Set<string>();

  return (id: string): string => {
    const existing = nameMap.get(id);
    if (existing !== undefined) return existing;

    const node = lookup.get(id);
    let rawName = node?.data?.name;
    if (!rawName || String(rawName).trim() === "") {
      rawName = node?.data?.label || id;
    }
    let name = String(rawName).replace(/[^a-zA-Z0-9_]/g, "_");
    if (/^[0-9]/.test(name)) {
      name = "v_" + name;
    }

    let finalName = name;
    let counter = 1;
    while (usedNames.has(finalName)) {
      finalName = `${name}_${counter}`;
      counter++;
    }

    nameMap.set(id, finalName);
    usedNames.add(finalName);
    return finalName;
  };
}

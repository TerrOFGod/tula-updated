const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');

const target1 = 'if ((unconditionalIncomingByNode.get(node.id) ?? 0) > 0) return false;';
code = code.replace(target1, '// removed incoming check');

const target2 = 'if (!isAutomatic) {\r\n          return tasks;\r\n        }';
const target3 = 'if (!isAutomatic) {\n          return tasks;\n        }';
code = code.replace(target2, '// removed isAutomatic check').replace(target3, '// removed isAutomatic check');

code = code.replace(
  'const totalDesired = outgoing.reduce((sum, e) => sum + (isTriggerEdge(e) ? 1 : resolveEdge(e, ctx)), 0);',
  'const totalDesired = outgoing.reduce((sum, e) => sum + (isTriggerEdge(e) ? 1 : resolveEdge(e, ctx)), 0); console.log("ROOT EVAL:", node.data?.name, "totalDesired:", totalDesired, "value:", value);'
);

code = code.replace(
  'export function generateTasksFromSource(',
  'export function generateTasksFromSource( node: SimNode, priority: TreeNodePriority, ctx: EngineTreeBuildContext, ancestry: string[], path: string, depth: number, parentTreeId?: string): PendingTransferTask[] { console.log("generateTasksFromSource CALLED FOR:", node.data?.name, "depth:", depth); return generateTasksFromSource_impl(node, priority, ctx, ancestry, path, depth, parentTreeId); }\nexport function generateTasksFromSource_impl('
);

fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

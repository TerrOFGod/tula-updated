const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'export function generateTasksFromSource(',
  'export function generateTasksFromSource( node: SimNode, priority: TreeNodePriority, ctx: EngineTreeBuildContext, ancestry: string[], path: string, depth: number, parentTreeId?: string): PendingTransferTask[] { console.log("generateTasksFromSource CALLED FOR:", node.data?.name, "depth:", depth); const tasks = generateTasksFromSource_impl(node, priority, ctx, ancestry, path, depth, parentTreeId); console.log("TASKS GENERATED:", tasks.map(t => t.id)); return tasks; }\nexport function generateTasksFromSource_impl('
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

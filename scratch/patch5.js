const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'console.log("TASKS GENERATED:", tasks.map(t => t.id));',
  'console.log("TASKS GENERATED:", tasks.map(t => t.sourceId + "->" + t.targetId));'
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'const rootIds = new Set(roots.map(r => r.id));',
  'const rootIds = new Set(roots.map(r => r.id)); console.log("ROOTS:", roots.map(r => r.data?.name));'
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

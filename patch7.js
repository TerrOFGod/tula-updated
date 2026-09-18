const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'const poolVal = s && s.type === "pool" ? s.value : (typeof node.data?.value === "number" ? node.data.value : 0);',
  'const poolVal = s && s.type === "pool" ? s.value : (typeof node.data?.value === "number" ? node.data.value : 0); console.log("poolVal:", poolVal);'
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

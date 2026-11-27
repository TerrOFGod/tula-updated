const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'if ((unconditionalIncomingByNode.get(node.id) ?? 0) > 0) return false;',
  'if ((unconditionalIncomingByNode.get(node.id) ?? 0) > 0) { console.log("SKIPPED ROOT:", node.data?.name); return false; }'
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

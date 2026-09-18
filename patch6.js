const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/tree/tree-builder.ts', 'utf8');
code = code.replace(
  'const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isModifierEdge(e));',
  'const outgoingEdges = getOutgoingEdges(ctx, node.id).filter(e => !isModifierEdge(e)); console.log("OUTGOING EDGES:", outgoingEdges.length);'
);
fs.writeFileSync('packages/simulation-engine/src/tree/tree-builder.ts', code);

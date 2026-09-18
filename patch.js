const fs = require('fs');
let code = fs.readFileSync('packages/simulation-engine/src/core/edge-strategies/condition-utils.ts', 'utf8');
code = code.replace(
  'const result = evaluate(mathExpr, scope);',
  `if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS mathExpr=', mathExpr, 'scope=', scope); }
      const result = evaluate(mathExpr, scope);
      if (edge.source === '9Q6AeMPYdWR2dJI39SceS') { console.log('[DEBUG-EVAL] CHECK_TRIALS result=', result); }`
);
fs.writeFileSync('packages/simulation-engine/src/core/edge-strategies/condition-utils.ts', code);

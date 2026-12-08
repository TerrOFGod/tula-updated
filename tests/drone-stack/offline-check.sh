#!/usr/bin/env bash
# Checks the new TS core and Node process/worker adapters without installing NestJS/NextJS.
# Linux, Node.js >=20, TypeScript, and @types/node required. Does NOT run the full Tula app or PRISM.
set -euo pipefail
cd "$(dirname "$0")/../.."
ROOT=$PWD
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
TSC=${TSC:-tsc}
if [[ -z "${NODE_TYPES:-}" ]]; then
  NODE_TYPES=$(node -p "require('path').dirname(require('path').dirname(require.resolve('@types/node/package.json',{paths:[process.cwd()+'/packages/backend']})))" 2>/dev/null || true)
  [[ -n "$NODE_TYPES" ]] || NODE_TYPES="$(npm root -g)/ts-node/node_modules/@types"
fi
[[ -f "$NODE_TYPES/node/package.json" ]] || { echo 'Set NODE_TYPES to the directory containing @types/node'; exit 2; }
mkdir -p "$TMP/core" "$TMP/node_modules/@tula/simulation-engine" "$TMP/server"
"$TSC" --strict --noEmitOnError --target ES2021 --module commonjs --declaration --outDir "$TMP/core" packages/simulation-engine/src/drone-stack/*.ts
node tests/drone-stack/profile.cjs "$TMP/core"
cp "$TMP/core/"*.js "$TMP/core/"*.d.ts "$TMP/node_modules/@tula/simulation-engine/"
cat > "$TMP/node_modules/@tula/simulation-engine/index.d.ts" <<'TYPES'
export * as DroneStack from './adapter';
export {executeProfile,validateRequest} from './profile';
TYPES
cat > "$TMP/node_modules/@tula/simulation-engine/index.js" <<'JS'
exports.DroneStack=require('./adapter');
exports.executeProfile=require('./profile').executeProfile;
exports.validateRequest=require('./profile').validateRequest;
JS
cp packages/backend/src/modules/verify/drone-stack/{prism-runner,profile-runner,profile-worker}.ts "$TMP/"
(cd "$TMP"; "$TSC" --strict --noEmitOnError --target ES2022 --module commonjs --types node --typeRoots "$NODE_TYPES" --outDir server prism-runner.ts profile-runner.ts profile-worker.ts)
node "$ROOT/tests/drone-stack/server.cjs" "$TMP/server" "$TMP/core"

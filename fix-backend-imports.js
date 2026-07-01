const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [search, replace] of replacements) {
    // using regex to match from 'search' or from "search"
    const regex = new RegExp(`(['"])${search}(['"])`, 'g');
    content = content.replace(regex, `$1${replace}$2`);
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

const basePath = path.join(__dirname, 'packages', 'backend', 'src');

// 1. app.module.ts
replaceInFile(path.join(basePath, 'app.module.ts'), [
  ['./simulation/simulation.module', './modules/simulation/simulation.module'],
  ['./verify/verify.module', './modules/verify/verify.module'],
  ['./balance/balance.module', './modules/balance/balance.module'],
  ['./auth/auth.module', './modules/auth/auth.module'],
  ['./graphs/graphs.module', './modules/graphs/graphs.module'],
  ['./users/users.module', './modules/users/users.module'],
]);

// 2. auth
replaceInFile(path.join(basePath, 'modules', 'auth', 'api', 'auth.controller.ts'), [
  ['./auth.service', '../application/auth.service']
]);
replaceInFile(path.join(basePath, 'modules', 'auth', 'application', 'auth.service.ts'), [
  ['../users/users.service', '../../users/application/users.service']
]);
replaceInFile(path.join(basePath, 'modules', 'auth', 'auth.module.ts'), [
  ['./auth.service', './application/auth.service'],
  ['./auth.controller', './api/auth.controller'],
  ['./jwt.strategy', './api/jwt.strategy']
]);

// 3. balance
replaceInFile(path.join(basePath, 'modules', 'balance', 'api', 'balance.controller.ts'), [
  ['./balance.service', '../application/balance.service'],
  ['../dto/balance.dto', './dto/balance.dto'],
  ['../auth/jwt-auth.guard', '../../auth/api/jwt-auth.guard']
]);
replaceInFile(path.join(basePath, 'modules', 'balance', 'api', 'dto', 'balance.dto.ts'), [
  ['./shared-node-edge.dto', '../../../graphs/api/dto/shared-node-edge.dto']
]);
replaceInFile(path.join(basePath, 'modules', 'balance', 'balance.module.ts'), [
  ['./balance.controller', './api/balance.controller'],
  ['./balance.service', './application/balance.service']
]);
replaceInFile(path.join(basePath, 'modules', 'balance', 'balance.service.spec.ts'), [
  ['./balance.service', './application/balance.service']
]);

// 4. graphs
replaceInFile(path.join(basePath, 'modules', 'graphs', 'api', 'graphs.controller.ts'), [
  ['./graphs.service', '../application/graphs.service'],
  ['../auth/jwt-auth.guard', '../../auth/api/jwt-auth.guard']
]);
replaceInFile(path.join(basePath, 'modules', 'graphs', 'application', 'graphs.service.ts'), [
  ['../database/entities/graph.entity', '../../../database/entities/graph.entity'],
  ['../database/entities/sim-node.entity', '../../../database/entities/sim-node.entity'],
  ['../database/entities/sim-edge.entity', '../../../database/entities/sim-edge.entity'],
  ['../database/entities/graph-commit.entity', '../../../database/entities/graph-commit.entity'],
  ['./dto/graphs.dto', '../api/dto/graphs.dto']
]);
replaceInFile(path.join(basePath, 'modules', 'graphs', 'graphs.module.ts'), [
  ['./graphs.controller', './api/graphs.controller'],
  ['./graphs.service', './application/graphs.service'],
  ['../database/entities/graph.entity', '../../database/entities/graph.entity'],
  ['../database/entities/sim-node.entity', '../../database/entities/sim-node.entity'],
  ['../database/entities/sim-edge.entity', '../../database/entities/sim-edge.entity'],
  ['../database/entities/graph-commit.entity', '../../database/entities/graph-commit.entity']
]);

// 5. simulation
replaceInFile(path.join(basePath, 'modules', 'simulation', 'api', 'dto', 'simulation.dto.ts'), [
  ['./shared-node-edge.dto', '../../../graphs/api/dto/shared-node-edge.dto']
]);
replaceInFile(path.join(basePath, 'modules', 'simulation', 'api', 'simulation.controller.ts'), [
  ['./simulation.service', '../application/simulation.service'],
  ['./simulation-worker.service', '../application/simulation-worker.service'],
  ['../dto/simulation.dto', './dto/simulation.dto'],
  ['../auth/jwt-auth.guard', '../../auth/api/jwt-auth.guard']
]);
replaceInFile(path.join(basePath, 'modules', 'simulation', 'simulation-worker.service.spec.ts'), [
  ['./simulation-worker.service', './application/simulation-worker.service'],
  ['../core/tests/fixtures/graph.fixture', '../../core/tests/fixtures/graph.fixture']
]);
replaceInFile(path.join(basePath, 'modules', 'simulation', 'simulation.service.spec.ts'), [
  ['./simulation.service', './application/simulation.service'],
  ['../core/tests/fixtures/graph.fixture', '../../core/tests/fixtures/graph.fixture']
]);
replaceInFile(path.join(basePath, 'modules', 'simulation', 'simulation.gateway.ts'), [
  ['./simulation.service', './application/simulation.service']
]);
replaceInFile(path.join(basePath, 'modules', 'simulation', 'simulation.module.ts'), [
  ['./simulation.controller', './api/simulation.controller'],
  ['./simulation.service', './application/simulation.service'],
  ['./simulation-worker.service', './application/simulation-worker.service']
]);

// 6. users
replaceInFile(path.join(basePath, 'modules', 'users', 'application', 'users.service.ts'), [
  ['../database/entities/user.entity', '../../../database/entities/user.entity']
]);
replaceInFile(path.join(basePath, 'modules', 'users', 'users.module.ts'), [
  ['../database/entities/user.entity', '../../database/entities/user.entity'],
  ['./users.service', './application/users.service']
]);

// 7. verify
replaceInFile(path.join(basePath, 'modules', 'verify', 'api', 'dto', 'verify.dto.ts'), [
  ['./shared-node-edge.dto', '../../../graphs/api/dto/shared-node-edge.dto']
]);
replaceInFile(path.join(basePath, 'modules', 'verify', 'api', 'verify.controller.ts'), [
  ['./verify.service', '../application/verify.service'],
  ['../dto/verify.dto', './dto/verify.dto'],
  ['../auth/jwt-auth.guard', '../../auth/api/jwt-auth.guard']
]);
replaceInFile(path.join(basePath, 'modules', 'verify', 'verify.module.ts'), [
  ['./verify.controller', './api/verify.controller'],
  ['./verify.service', './application/verify.service']
]);
replaceInFile(path.join(basePath, 'modules', 'verify', 'verify.service.spec.ts'), [
  ['./verify.service', './application/verify.service']
]);

console.log('Backend imports fixed.');

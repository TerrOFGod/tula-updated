const fs = require('fs');
const path = require('path');

const bPath = path.join(__dirname, 'packages', 'backend', 'src', 'modules');

function m(oldP, newP) {
  if (fs.existsSync(oldP)) {
    fs.renameSync(oldP, newP);
    console.log(`Moved ${oldP} to ${newP}`);
  }
}

// move worker
m(path.join(bPath, 'simulation', 'simulation.worker.ts'), path.join(bPath, 'simulation', 'application', 'simulation.worker.ts'));
// move gateway
m(path.join(bPath, 'simulation', 'simulation.gateway.ts'), path.join(bPath, 'simulation', 'api', 'simulation.gateway.ts'));
// move specs
m(path.join(bPath, 'simulation', 'simulation.service.spec.ts'), path.join(bPath, 'simulation', 'application', 'simulation.service.spec.ts'));
m(path.join(bPath, 'simulation', 'simulation-worker.service.spec.ts'), path.join(bPath, 'simulation', 'application', 'simulation-worker.service.spec.ts'));
m(path.join(bPath, 'balance', 'balance.service.spec.ts'), path.join(bPath, 'balance', 'application', 'balance.service.spec.ts'));
m(path.join(bPath, 'verify', 'verify.service.spec.ts'), path.join(bPath, 'verify', 'application', 'verify.service.spec.ts'));

function replaceInFile(filePath, replacements) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [search, replace] of replacements) {
    const regex = new RegExp(`(['"])${search}(['"])`, 'g');
    content = content.replace(regex, `$1${replace}$2`);
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

replaceInFile(path.join(bPath, 'simulation', 'simulation.module.ts'), [
  ['./simulation.gateway', './api/simulation.gateway']
]);

replaceInFile(path.join(bPath, 'simulation', 'api', 'simulation.gateway.ts'), [
  ['./application/simulation.service', '../application/simulation.service']
]);

replaceInFile(path.join(bPath, 'simulation', 'application', 'simulation.service.spec.ts'), [
  ['./application/simulation.service', './simulation.service']
]);
replaceInFile(path.join(bPath, 'simulation', 'application', 'simulation-worker.service.spec.ts'), [
  ['./application/simulation-worker.service', './simulation-worker.service']
]);
replaceInFile(path.join(bPath, 'balance', 'application', 'balance.service.spec.ts'), [
  ['./application/balance.service', './balance.service']
]);
replaceInFile(path.join(bPath, 'verify', 'application', 'verify.service.spec.ts'), [
  ['./application/verify.service', './verify.service']
]);

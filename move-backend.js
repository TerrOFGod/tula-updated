const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'packages', 'backend', 'src');

const modules = ['auth', 'balance', 'graphs', 'simulation', 'users', 'verify'];

// 1. Move global DTOs
const globalDtos = [
  { name: 'balance.dto.ts', module: 'balance' },
  { name: 'simulation.dto.ts', module: 'simulation' },
  { name: 'verify.dto.ts', module: 'verify' },
  { name: 'shared-node-edge.dto.ts', module: 'graphs' },
];

function mkdirp(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

for (const dto of globalDtos) {
  const oldPath = path.join(basePath, 'dto', dto.name);
  if (fs.existsSync(oldPath)) {
    const newDir = path.join(basePath, 'modules', dto.module, 'api', 'dto');
    mkdirp(newDir);
    fs.renameSync(oldPath, path.join(newDir, dto.name));
    console.log(`Moved ${dto.name}`);
  }
}

for (const mod of modules) {
  const modDir = path.join(basePath, mod);
  if (!fs.existsSync(modDir)) continue;

  const newModDir = path.join(basePath, 'modules', mod);
  const apiDir = path.join(newModDir, 'api');
  const appDir = path.join(newModDir, 'application');
  const domainDir = path.join(newModDir, 'domain');
  const infraDir = path.join(newModDir, 'infrastructure');

  mkdirp(apiDir);
  mkdirp(appDir);
  mkdirp(domainDir);
  mkdirp(infraDir);

  const files = fs.readdirSync(modDir, { withFileTypes: true });
  for (const file of files) {
    const oldPath = path.join(modDir, file.name);
    let newPath;

    if (file.isDirectory()) {
      if (file.name === 'dto') {
        const targetDtoDir = path.join(apiDir, 'dto');
        mkdirp(targetDtoDir);
        // move all inside dto
        const dFiles = fs.readdirSync(oldPath);
        for (const df of dFiles) {
          fs.renameSync(path.join(oldPath, df), path.join(targetDtoDir, df));
        }
        fs.rmdirSync(oldPath);
      } else {
        newPath = path.join(newModDir, file.name);
        fs.renameSync(oldPath, newPath);
      }
    } else {
      if (file.name.endsWith('.controller.ts') || file.name.endsWith('.guard.ts') || file.name.endsWith('.strategy.ts')) {
        newPath = path.join(apiDir, file.name);
      } else if (file.name.endsWith('.service.ts')) {
        newPath = path.join(appDir, file.name);
      } else {
        newPath = path.join(newModDir, file.name);
      }
      fs.renameSync(oldPath, newPath);
    }
  }
  // cleanup old mod dir if empty
  try {
    fs.rmdirSync(modDir);
  } catch (e) {
    console.log(`Could not remove ${modDir}`);
  }
}
console.log('Backend moved.');

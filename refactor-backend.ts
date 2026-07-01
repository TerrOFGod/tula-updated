import { Project } from 'ts-morph';
import * as path from 'path';

const project = new Project({
  tsConfigFilePath: 'packages/backend/tsconfig.json',
});

const modules = ['auth', 'balance', 'graphs', 'simulation', 'users', 'verify'];
const basePath = path.join(__dirname, 'packages', 'backend', 'src');

// 1. Move global DTOs
const globalDtos = [
  { name: 'balance.dto.ts', module: 'balance' },
  { name: 'simulation.dto.ts', module: 'simulation' },
  { name: 'verify.dto.ts', module: 'verify' },
  { name: 'shared-node-edge.dto.ts', module: 'graphs' },
];

for (const dto of globalDtos) {
  const file = project.getSourceFile(path.join(basePath, 'dto', dto.name));
  if (file) {
    const newDir = project.createDirectory(path.join(basePath, 'modules', dto.module, 'api', 'dto'));
    console.log(`Moving ${dto.name} to ${newDir.getPath()}`);
    file.moveToDirectory(newDir);
  } else {
    console.warn(`File not found: ${dto.name}`);
  }
}

// 2. Refactor each module
for (const mod of modules) {
  const modDir = project.getDirectory(path.join(basePath, mod));
  if (!modDir) {
    console.warn(`Module dir not found: ${mod}`);
    continue;
  }

  const newModDir = project.createDirectory(path.join(basePath, 'modules', mod));
  const apiDir = project.createDirectory(path.join(basePath, 'modules', mod, 'api'));
  const appDir = project.createDirectory(path.join(basePath, 'modules', mod, 'application'));
  const domainDir = project.createDirectory(path.join(basePath, 'modules', mod, 'domain'));
  const infraDir = project.createDirectory(path.join(basePath, 'modules', mod, 'infrastructure'));

  const files = modDir.getSourceFiles();
  for (const file of files) {
    const fileName = file.getBaseName();
    if (fileName.endsWith('.controller.ts')) {
      file.moveToDirectory(apiDir);
    } else if (fileName.endsWith('.service.ts')) {
      file.moveToDirectory(appDir);
    } else if (fileName.endsWith('.module.ts')) {
      file.moveToDirectory(newModDir);
    } else if (fileName.endsWith('.guard.ts') || fileName.endsWith('.strategy.ts')) {
      file.moveToDirectory(apiDir);
    } else {
      file.moveToDirectory(newModDir);
    }
  }

  // Also move nested directories inside the module (like auth/dto)
  const dirs = modDir.getDirectories();
  for (const dir of dirs) {
    const dirName = dir.getBaseName();
    if (dirName === 'dto') {
      const targetDtoDir = project.createDirectory(path.join(basePath, 'modules', mod, 'api', 'dto'));
      for (const f of dir.getSourceFiles()) {
        f.moveToDirectory(targetDtoDir);
      }
    }
  }
}

project.save().then(() => {
  console.log('Backend refactoring completed.');
}).catch(console.error);

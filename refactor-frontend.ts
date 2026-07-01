import { Project } from 'ts-morph';
import * as path from 'path';

const project = new Project({
  tsConfigFilePath: 'packages/frontend/tsconfig.json',
});

const basePath = path.join(__dirname, 'packages', 'frontend', 'src');

function moveDir(oldPath: string, newPath: string) {
  const dir = project.getDirectory(oldPath);
  if (dir) {
    console.log(`Moving ${oldPath} to ${newPath}`);
    const newDir = project.createDirectory(newPath);
    for (const f of dir.getSourceFiles()) {
      f.moveToDirectory(newDir);
    }
    for (const d of dir.getDirectories()) {
      d.moveToDirectory(newDir);
    }
  } else {
    console.warn(`Dir not found: ${oldPath}`);
  }
}

// 1. Move features
moveDir(path.join(basePath, 'features', 'canvas'), path.join(basePath, 'widgets', 'graph-canvas'));
moveDir(path.join(basePath, 'features', 'nodes'), path.join(basePath, 'entities', 'node'));
moveDir(path.join(basePath, 'features', 'forms'), path.join(basePath, 'shared', 'ui', 'forms'));

// 2. Move shared schema-form to feature
moveDir(path.join(basePath, 'shared', 'schema-form'), path.join(basePath, 'features', 'schema-form'));

// 3. Create new features (just create the directories)
project.createDirectory(path.join(basePath, 'features', 'simulation-run'));
project.createDirectory(path.join(basePath, 'features', 'node-edit'));
project.createDirectory(path.join(basePath, 'features', 'graph-import'));

// 4. Move infrastructure out of shared
moveDir(path.join(basePath, 'shared', 'api'), path.join(basePath, 'infrastructure', 'api'));
moveDir(path.join(basePath, 'shared', 'adapters'), path.join(basePath, 'infrastructure', 'adapters'));

// 5. Move state out of shared
moveDir(path.join(basePath, 'shared', 'store'), path.join(basePath, 'state', 'store'));

project.save().then(() => {
  console.log('Frontend refactoring completed.');
}).catch(console.error);

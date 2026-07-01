const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'packages', 'frontend', 'src');

function mkdirp(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function moveDir(oldPath, newPath) {
  if (fs.existsSync(oldPath)) {
    mkdirp(path.dirname(newPath));
    fs.renameSync(oldPath, newPath);
    console.log(`Moved ${oldPath} to ${newPath}`);
  } else {
    console.log(`Warning: ${oldPath} does not exist`);
  }
}

// 1. Move features
moveDir(path.join(basePath, 'features', 'canvas'), path.join(basePath, 'widgets', 'graph-canvas'));
moveDir(path.join(basePath, 'features', 'nodes'), path.join(basePath, 'entities', 'node'));
moveDir(path.join(basePath, 'features', 'forms'), path.join(basePath, 'shared', 'ui', 'forms'));

// 2. Move shared schema-form to feature
moveDir(path.join(basePath, 'shared', 'schema-form'), path.join(basePath, 'features', 'schema-form'));

// 3. Create new features (just create directories)
mkdirp(path.join(basePath, 'features', 'simulation-run'));
mkdirp(path.join(basePath, 'features', 'node-edit'));
mkdirp(path.join(basePath, 'features', 'graph-import'));

// 4. Move infrastructure out of shared
moveDir(path.join(basePath, 'shared', 'api'), path.join(basePath, 'infrastructure', 'api'));
moveDir(path.join(basePath, 'shared', 'adapters'), path.join(basePath, 'infrastructure', 'adapters'));

// 5. Move state out of shared
moveDir(path.join(basePath, 'shared', 'store'), path.join(basePath, 'state', 'store'));

console.log('Frontend moved.');

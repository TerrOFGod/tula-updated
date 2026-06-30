const fs = require('fs');
const path = require('path');

function walk(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (file === 'node_modules' || file === 'dist' || file === '.next') continue;
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      walk(filepath, callback);
    } else if (filepath.endsWith('.ts') || filepath.endsWith('.tsx')) {
      callback(filepath);
    }
  }
}

function replaceImports(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // Replace 'shared/enums' -> '@tula/shared-types'
  content = content.replace(/['"]shared\/enums['"]/g, "'@tula/shared-types'");
  
  // Replace 'shared/simulation-types' -> '@tula/shared-types'
  content = content.replace(/['"]shared\/simulation-types['"]/g, "'@tula/shared-types'");
  
  // Replace 'shared/simulation-utils' -> '@tula/shared-utils'
  content = content.replace(/['"]shared\/simulation-utils['"]/g, "'@tula/shared-utils'");
  
  // Replace 'shared' if it was imported directly (assuming index.ts exported all)
  // this is risky, but let's try it for '@tula/shared-types' as a fallback
  content = content.replace(/['"]shared['"]/g, "'@tula/shared-types'");

  // Replace frontend lib and component aliases
  // @/components/ui/ -> @/shared/ui/
  content = content.replace(/['"]@\/components\/ui\/([^'"]+)['"]/g, "'@/shared/ui/$1'");
  
  // @/lib/ -> @/shared/
  content = content.replace(/['"]@\/lib\/([^'"]+)['"]/g, "'@/shared/$1'");

  // Replace relative paths that went to lib or components
  content = content.replace(/['"](\.\.\/)*components\/ui\/([^'"]+)['"]/g, "'@/shared/ui/$2'");
  content = content.replace(/['"](\.\.\/)*lib\/([^'"]+)['"]/g, "'@/shared/$2'");

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Updated imports in', filePath);
  }
}

walk(path.join(__dirname, 'packages', 'frontend', 'src'), replaceImports);
walk(path.join(__dirname, 'packages', 'backend', 'src'), replaceImports);

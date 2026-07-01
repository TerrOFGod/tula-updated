const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, 'packages', 'frontend', 'src');

const replacements = [
  ['@/features/canvas', '@/widgets/graph-canvas'],
  ['@/features/nodes', '@/entities/node'],
  ['@/features/forms', '@/shared/ui/forms'],
  ['@/shared/schema-form', '@/features/schema-form'],
  ['@/shared/api', '@/infrastructure/api'],
  ['@/shared/adapters', '@/infrastructure/adapters'],
  ['@/shared/store', '@/state/store']
];

function walk(dir) {
  const files = fs.readdirSync(dir, { withFileTypes: true });
  for (const file of files) {
    const filePath = path.join(dir, file.name);
    if (file.isDirectory()) {
      walk(filePath);
    } else if (file.name.endsWith('.ts') || file.name.endsWith('.tsx')) {
      let content = fs.readFileSync(filePath, 'utf8');
      let modified = false;
      for (const [search, replace] of replacements) {
        if (content.includes(search)) {
          // split and join to replace all instances
          content = content.split(search).join(replace);
          modified = true;
        }
      }
      if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
      }
    }
  }
}

walk(basePath);
console.log('Frontend absolute imports fixed.');

const fs = require('fs');
const path = require('path');

function replaceInFile(filePath, replacements) {
  if (!fs.existsSync(filePath)) {
    console.log(`Warning: ${filePath} not found`);
    return;
  }
  let content = fs.readFileSync(filePath, 'utf8');
  for (const [search, replace] of replacements) {
    const regex = new RegExp(`(['"])${search}(['"])`, 'g');
    content = content.replace(regex, `$1${replace}$2`);
  }
  fs.writeFileSync(filePath, content, 'utf8');
}

const basePath = path.join(__dirname, 'packages', 'frontend', 'src');

replaceInFile(path.join(basePath, 'features', 'abstractions', 'components', 'abstraction-concrete-config.tsx'), [
  ['../../nodes/model/node.types', '@/entities/node/nodes/model/node.types']
]);

replaceInFile(path.join(basePath, 'features', 'abstractions', 'components', 'abstraction-library-sidebar.tsx'), [
  ['@/entities/node/components/draggable-node', '@/entities/node/nodes/components/draggable-node']
]);

replaceInFile(path.join(basePath, 'features', 'node-details', 'components', 'generate-event-graph-button.tsx'), [
  ['@/entities/node/hooks/use-node-actions', '@/entities/node/nodes/hooks/use-node-actions']
]);

replaceInFile(path.join(basePath, 'features', 'node-details', 'components', 'node-details-form.tsx'), [
  ['../../forms/dynamic-form', '@/shared/ui/forms/dynamic-form']
]);

replaceInFile(path.join(basePath, 'features', 'node-details', 'hooks', 'use-node-details-panel.ts'), [
  ['@/entities/node/hooks/use-node-actions', '@/entities/node/nodes/hooks/use-node-actions']
]);

replaceInFile(path.join(basePath, 'features', 'node-details', 'model', 'node-details.model.ts'), [
  ['@/entities/node/model/node.types', '@/entities/node/nodes/model/node.types']
]);

replaceInFile(path.join(basePath, 'shared', 'ui', 'forms', 'components', 'blocks', 'converter-prob-effects-editor.tsx'), [
  ['../../../../shared/types/node-details-types', '@/shared/types/node-details-types']
]);

replaceInFile(path.join(basePath, 'shared', 'ui', 'forms', 'components', 'fields', 'generate-event-graph-field.tsx'), [
  ['@/entities/node/hooks/use-node-actions', '@/entities/node/nodes/hooks/use-node-actions']
]);

replaceInFile(path.join(basePath, 'shared', 'utils', 'flow-position.ts'), [
  ['../adapters/dom.adapter', '@/infrastructure/adapters/dom.adapter']
]);

replaceInFile(path.join(basePath, 'widgets', 'graph-canvas', 'components', 'node-library-panel.tsx'), [
  ['@/entities/node/components/draggable-node', '@/entities/node/nodes/components/draggable-node']
]);

replaceInFile(path.join(basePath, 'widgets', 'graph-canvas', 'components', 'toolbar.tsx'), [
  ['@/entities/node/components/draggable-node', '@/entities/node/nodes/components/draggable-node'],
  ['@/entities/node/hooks/use-node-actions', '@/entities/node/nodes/hooks/use-node-actions']
]);

replaceInFile(path.join(basePath, 'widgets', 'graph-canvas', 'flow.tsx'), [
  ['@/entities/node/hooks/use-node-actions', '@/entities/node/nodes/hooks/use-node-actions'],
  ['@/entities/node', '@/entities/node/nodes'],
  ['../node-details/node-details-modal', '@/features/node-details/node-details-modal'],
  ['../abstractions/components/abstraction-concrete-config', '@/features/abstractions/components/abstraction-concrete-config'],
  ['../abstractions/components/abstraction-library-sidebar', '@/features/abstractions/components/abstraction-library-sidebar']
]);

console.log('Frontend secondary imports fixed.');

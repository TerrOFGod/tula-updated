import { StructType } from '@tula/shared-types';
import { AnyNodeData, EntityNodeData } from './node.types';
import { generateInfoFields, InfoField } from '@/entities/node/node-info-fields';

// Функция получения динамических размеров для Expanded Entity
export const getExpandedNodeSize = (data: AnyNodeData, defaultMin = 200, defaultHeight = 150) => {
  const struct = data.struct;
  if (![StructType.Entity, StructType.State, StructType.Event, StructType.Rule, StructType.Operator].includes(struct)) {
    // Uniform, minimalist size for base Tula nodes
    return { minWidth: 110, minHeight: 64 };
  }
  if (!data.expanded) return { minWidth: 60, minHeight: 60 };

  // Если есть динамически вычисленные ширина/высота, используем их
  if (typeof data.width === 'number' && typeof data.height === 'number') {
    return { minWidth: data.width, minHeight: data.height };
  }

  // For Entity, count states; for others, maybe count something else.
  // For simplicity, we'll use a fixed expanded size for non-Entity Spec nodes.
  if (struct === StructType.Entity) {
    const statesCount = (data as EntityNodeData).states?.length ?? 0;
    if (statesCount === 0) return { minWidth: defaultMin, minHeight: defaultHeight };
    const cols = Math.ceil(Math.sqrt(statesCount));
    const rows = Math.ceil(statesCount / cols);
    const step = 80;
    const padding = 20;
    return {
      minWidth: padding + cols * step + padding,
      minHeight: padding + rows * step + padding,
    };
  }
  // For State, Event, Rule – use a reasonable default expanded size
  return { minWidth: 200, minHeight: 150 };
};

// Формирование InfoField (можно делегировать существующей generateInfoFields)
// Для чистоты модели оставим заглушку, но в реальности импортируем из lib/node-info-fields
export const getNodeInfoFields = (struct: StructType, data: AnyNodeData): InfoField[] => {
  // Импортируем существующий генератор, чтобы не дублировать 200 строк
  return generateInfoFields(struct, data);
};

// Стили для активного / мигающего / удалённого узла
export const getNodeStyleModifiers = (
  isActive: boolean,
  isBlinking: boolean,
  toBeDeleted: boolean,
  selected: boolean
): React.CSSProperties => {
  return {
    opacity: toBeDeleted ? 0.3 : 1,
    boxShadow: isActive ? '0 0 0 4px #fbbf24' : undefined,
    animation: isBlinking ? 'blink 0.25s ease-in-out 2' : undefined,
    outline: selected ? '2px solid #3b82f6' : undefined,
    outlineOffset: selected ? '2px' : undefined,
  };
};

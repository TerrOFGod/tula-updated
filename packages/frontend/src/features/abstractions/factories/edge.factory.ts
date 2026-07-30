import { Operator } from '@tula/shared-types';
import { nanoid } from "nanoid/non-secure";

interface CreateEdgeParams {
  source: string;
  target: string;
  edgeBlock: string;
  edgeSubtype?: string;
  operator?: Operator; // Добавляем оператор для стилизации ребра
  probabilityValue?: number; // Добавили поддержку вероятности
  [key: string]: any; // Дополнительные параметры
}

export const createEdge = ({
  source,
  target,
  edgeBlock,
  edgeSubtype = "default",
  operator,
  probabilityValue,
  ...rest
}: CreateEdgeParams) => {
  return {
    id: nanoid(),
    source,
    target,
    type: "positionable-edge",
    style:
      operator != null
        ? {
            stroke: operator === Operator.Plus ? "#000" : "#00f",
            strokeWidth: 2,
          }
        : undefined,
    data: {
      edgeBlock,
      edgeSubtype,
      type: "bezier",
      positionHandlers: [],
      toBeDeleted: false,
      ...(probabilityValue !== undefined ? { probabilityValue } : {}),
      ...rest,
    },
  };
};

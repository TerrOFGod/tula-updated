"use client";

import { Button } from '@/shared/ui/button';
import { FieldRendererProps } from "../../field-render-props";
import { Operator, Scope, ValueMode } from '@tula/shared-types';
import { useNodeActions } from "@/entities/node/nodes/hooks/use-node-actions";

export const GenerateEventGraphField = ({ data, context }: FieldRendererProps) => {
  const { addEventSubgraph } = useNodeActions();
  const nodeId = (context as { nodeId?: string } | undefined)?.nodeId;

  console.log("GenerateEventGraphField data", data);

  const handleClick = () => {
    if (!addEventSubgraph || !nodeId) {
      console.warn("addEventSubgraph or nodeId missing");
      return;
    }

    // data – это текущий объект события (переданный из DynamicForm)
    addEventSubgraph(
      {
        eventName: (data?.name as string) || "",
        operator: (data?.effectOperator === "+" ? Operator.Plus : Operator.Minus),
        targetEntityId: data?.targetEntityId as string | null,
        targetStateId: data?.effectTargetStateId as string | null,
        stateScope: (data?.effectTargetStateScope as Scope) || Scope.Self,
        valueMode: (data?.effectValueMode as ValueMode) || ValueMode.Literal,
        literalValue: data?.effectLiteralValue as number | undefined,
        valueStateScope: data?.effectValueStateScope as Scope | undefined,
        valueStateId: data?.effectValueStateId as string | null,
      },
      nodeId,
      { x: 0, y: 0 }
    );
  };

  return (
    <Button onClick={handleClick} variant="default" size="sm" className="w-full">
      Generate Event Graph
    </Button>
  );
};

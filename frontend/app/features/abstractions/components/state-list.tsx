import React from "react";
import { AbstractState, EntityAbstraction } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { StateEditor } from "./state-editor";

interface StateListProps {
  states: AbstractState[];
  availableAbstractions: EntityAbstraction[];
  abstractionName: string;
  onAddState: () => void;
  onUpdateState: (id: string, updates: Partial<AbstractState>) => void;
  onRemoveState: (id: string) => void;
}

export const StateList: React.FC<StateListProps> = ({
  states,
  availableAbstractions,
  abstractionName,
  onAddState,
  onUpdateState,
  onRemoveState,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle>Состояния</CardTitle>
          <CardDescription>Управление состояниями абстракции</CardDescription>
        </div>
        <Button onClick={onAddState} size="sm" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Добавить состояние
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {states.length === 0 && (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Нет состояний. Нажмите «Добавить состояние».
          </div>
        )}
        {states.map((state) => (
          <StateEditor
            key={state.id}
            state={state}
            abstractions={availableAbstractions}
            onChange={(updates) => onUpdateState(state.id, updates)}
            onRemove={() => onRemoveState(state.id)}
            currentAbstractionName={abstractionName}
          />
        ))}
      </CardContent>
    </Card>
  );
};

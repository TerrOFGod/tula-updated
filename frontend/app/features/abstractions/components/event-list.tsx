import React from "react";
import { AbstractEvent, AbstractState, EntityAbstraction } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { EventEditor } from "./event-editor";

interface EventListProps {
  events: AbstractEvent[];
  availableAbstractions: EntityAbstraction[];
  states: AbstractState[];
  abstractionName: string;
  onAddEvent: () => void;
  onUpdateEvent: (id: string, updates: Partial<AbstractEvent>) => void;
  onRemoveEvent: (id: string) => void;
}

export const EventList: React.FC<EventListProps> = ({
  events,
  availableAbstractions,
  states,
  abstractionName,
  onAddEvent,
  onUpdateEvent,
  onRemoveEvent,
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
        <div>
          <CardTitle>События</CardTitle>
          <CardDescription>Управление событиями абстракции</CardDescription>
        </div>
        <Button onClick={onAddEvent} size="sm" variant="outline">
          <PlusCircle className="mr-2 h-4 w-4" />
          Добавить событие
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {events.length === 0 && (
          <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
            Нет событий. Нажмите «Добавить событие».
          </div>
        )}
        {events.map((event) => (
          <EventEditor
            key={event.id}
            event={event}
            abstractions={availableAbstractions}
            currentStates={states}
            onChange={(updates) => onUpdateEvent(event.id, updates)}
            onRemove={() => onRemoveEvent(event.id)}
            currentAbstractionName={abstractionName}
          />
        ))}
      </CardContent>
    </Card>
  );
};

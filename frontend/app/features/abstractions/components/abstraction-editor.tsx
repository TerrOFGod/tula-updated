"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useStore } from "@/app/store/store";
import { EntityAbstraction, AbstractState, AbstractEvent } from "../types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Save, X } from "lucide-react";
import { nanoid } from "nanoid/non-secure";
import { AbstractStateType } from "shared";
import { AbstractionForm } from "./abstraction-form";
import { StateList } from "./state-list";
import { EventList } from "./event-list";

interface AbstractionEditorProps {
  abstractionId?: string | null;
  onClose: () => void;
}

export const AbstractionEditor: React.FC<AbstractionEditorProps> = ({ abstractionId, onClose }) => {
  const abstractions = useStore((state) => state.abstractions);
  const addAbstraction = useStore((state) => state.addAbstraction);
  const updateAbstraction = useStore((state) => state.updateAbstraction);

  const existing = abstractionId ? abstractions.find((a) => a.id === abstractionId) : undefined;

  const [name, setName] = useState(existing?.name ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [states, setStates] = useState<AbstractState[]>(existing?.states ?? []);
  const [events, setEvents] = useState<AbstractEvent[]>(existing?.events ?? []);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setDescription(existing.description);
      setStates(existing.states);
      setEvents(existing.events);
    }
  }, [existing]);

  const handleSave = () => {
    if (!name.trim()) return;
    const abstractionData = { name, description, states, events };
    if (abstractionId) {
      updateAbstraction(abstractionId, abstractionData);
    } else {
      addAbstraction(abstractionData);
    }
    onClose();
  };

  const addState = () => {
    const newState: AbstractState = {
      id: nanoid(),
      name: "",
      type: AbstractStateType.Int,
      range: [0, 100],
      initialValue: 0,
    };
    setStates((prev) => [...prev, newState]);
    setIsDirty(true);
  };

  const updateState = (id: string, updates: Partial<AbstractState>) => {
    setStates((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
    setIsDirty(true);
  };

  const removeState = (id: string) => {
    setStates((prev) => prev.filter((s) => s.id !== id));
    setIsDirty(true);
  };

  const addEvent = () => {
    const newEvent: AbstractEvent = {
      id: nanoid(),
      name: "",
      effects: [],
      hasTrigger: false,
      triggerEventScope: undefined,
      triggerEventName: undefined,
    };
    setEvents((prev) => [...prev, newEvent]);
    setIsDirty(true);
  };

  const updateEvent = (id: string, updates: Partial<AbstractEvent>) => {
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    setIsDirty(true);
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
    setIsDirty(true);
  };

  // Формируем список абстракций для выбора в EventEditor
  const availableAbstractions = useMemo(() => {
    if (abstractionId) return abstractions;
    // Для новой абстракции добавляем её саму в список, если имя не пустое
    if (!name.trim()) return abstractions;
    const draftAbstraction: EntityAbstraction = {
      id: "draft",
      name,
      description,
      states,
      events,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    return [...abstractions, draftAbstraction];
  }, [abstractions, abstractionId, name, description, states, events]);

  return (
    <Sheet open={true} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="flex flex-col p-0 sm:max-w-none" style={{ maxWidth: "42rem", width: "42rem" }}>
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{abstractionId ? "Редактирование абстракции" : "Новая абстракция"}</SheetTitle>
          <SheetDescription>Определите абстрактную сущность, её состояния и события.</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="space-y-6 p-6">
              {/* Основная информация */}
              <AbstractionForm
                name={name}
                onChangeName={(val) => { setName(val); setIsDirty(true); }}
                description={description}
                onChangeDescription={(val) => { setDescription(val); setIsDirty(true); }}
              />

              {/* Вкладки состояний и событий */}
              <Tabs defaultValue="states" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="states">Состояния</TabsTrigger>
                  <TabsTrigger value="events">События</TabsTrigger>
                </TabsList>

                <TabsContent value="states" className="mt-4">
                  <StateList
                    states={states}
                    availableAbstractions={availableAbstractions}
                    abstractionName={name}
                    onAddState={addState}
                    onUpdateState={updateState}
                    onRemoveState={removeState}
                  />
                </TabsContent>

                <TabsContent value="events" className="mt-4">
                  <EventList
                    events={events}
                    availableAbstractions={availableAbstractions}
                    states={states}
                    abstractionName={name}
                    onAddEvent={addEvent}
                    onUpdateEvent={updateEvent}
                    onRemoveEvent={removeEvent}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            <X className="mr-2 h-4 w-4" />
            Отмена
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            <Save className="mr-2 h-4 w-4" />
            Сохранить
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

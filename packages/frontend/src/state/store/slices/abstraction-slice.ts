import { StateCreator } from 'zustand';
import { nanoid } from 'nanoid/non-secure';
import { EntityAbstraction, AbstractState, AbstractEvent } from '@/features/abstractions/types';

export interface AbstractionSlice {
  abstractions: EntityAbstraction[];
  addAbstraction: (abstraction: Omit<EntityAbstraction, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateAbstraction: (id: string, updates: Partial<EntityAbstraction>) => void;
  removeAbstraction: (id: string) => void;
  duplicateAbstraction: (id: string) => void;
  setAbstractions: (abstractions: EntityAbstraction[]) => void;
}

export const createAbstractionSlice: StateCreator<AbstractionSlice> = (set, get) => ({
  abstractions: [],

  addAbstraction: (abstraction) => {
    const now = Date.now();
    const newAbstraction: EntityAbstraction = {
      id: nanoid(),
      ...abstraction,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      abstractions: [...state.abstractions, newAbstraction],
    }));
  },

  updateAbstraction: (id, updates) => {
    set((state) => ({
      abstractions: state.abstractions.map((a) =>
        a.id === id ? { ...a, ...updates, updatedAt: Date.now() } : a
      ),
    }));
  },

  removeAbstraction: (id) => {
    set((state) => ({
      abstractions: state.abstractions.filter((a) => a.id !== id),
    }));
  },

  duplicateAbstraction: (id) => {
    const original = get().abstractions.find((a) => a.id === id);
    if (!original) return;
    const now = Date.now();
    const copy: EntityAbstraction = {
      ...original,
      id: nanoid(),
      name: `${original.name} (копия)`,
      createdAt: now,
      updatedAt: now,
      // глубокое копирование массивов
      states: original.states.map((s) => ({ ...s, id: nanoid() })),
      events: original.events.map((e) => ({
        ...e,
        id: nanoid(),
        effects: e.effects.map((eff) => ({ ...eff, id: nanoid() })),
        probabilisticEffects: e.effects?.filter((eff) => eff.probabilistic)
      })),
    };
    set((state) => ({
      abstractions: [...state.abstractions, copy],
    }));
  },

  setAbstractions: (abstractions) => {
    set({ abstractions });
  },
});
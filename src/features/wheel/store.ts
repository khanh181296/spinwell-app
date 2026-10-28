import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import { cleanOptions } from './pick'

export type Wheel = { id: string; emoji: string; name: string; options: string[] }
export type SpinResult = { id: string; wheel: string; option: string; at: number }

const HISTORY_LIMIT = 30

type WheelState = {
  wheels: Wheel[]
  activeId: string | null
  history: SpinResult[]
  /** Slices already drawn in elimination mode */
  drawn: number[]
  eliminate: boolean
  save: (wheel: Omit<Wheel, 'id'> & { id?: string }) => string
  remove: (id: string) => void
  select: (id: string) => void
  record: (wheel: Wheel, index: number, now?: Date) => void
  setEliminate: (value: boolean) => void
  resetDrawn: () => void
  clearHistory: () => void
}

export const useWheelStore = create<WheelState>()(
  persist(
    (set, get) => ({
      wheels: [],
      activeId: null,
      history: [],
      drawn: [],
      eliminate: false,
      save: ({ id, ...wheel }) => {
        const next = { ...wheel, options: cleanOptions(wheel.options), id: id ?? `${Date.now()}` }
        const exists = get().wheels.some((item) => item.id === next.id)
        set({
          wheels: exists
            ? get().wheels.map((item) => (item.id === next.id ? next : item))
            : [...get().wheels, next],
          activeId: next.id,
          drawn: [],
        })
        return next.id
      },
      remove: (id) => {
        const wheels = get().wheels.filter((item) => item.id !== id)
        set({
          wheels,
          activeId: get().activeId === id ? (wheels[0]?.id ?? null) : get().activeId,
          drawn: [],
        })
      },
      select: (activeId) => set({ activeId, drawn: [] }),
      record: (wheel, index, now = new Date()) =>
        set({
          history: [
            {
              id: `${now.getTime()}`,
              wheel: wheel.name,
              option: wheel.options[index]!,
              at: now.getTime(),
            },
            ...get().history,
          ].slice(0, HISTORY_LIMIT),
          drawn: get().eliminate ? [...get().drawn, index] : [],
        }),
      setEliminate: (eliminate) => set({ eliminate, drawn: [] }),
      resetDrawn: () => set({ drawn: [] }),
      clearHistory: () => set({ history: [] }),
    }),
    { name: 'wheels', storage: createJSONStorage(() => zustandStorage) },
  ),
)

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { zustandStorage } from '@/lib/storage'

import { parseNames, TEAM_EMOJIS } from './logic'

export type ClassList = { id: string; name: string; students: string[] }
export type Team = { id: string; emoji: string; name: string; members: string[]; score: number }

type ClassState = {
  classes: ClassList[]
  activeId: string | null
  /** Names already called in this round, per class */
  called: Record<string, string[]>
  noRepeat: boolean
  teams: Team[]
  save: (list: { id?: string; name: string; students: string }) => string
  remove: (id: string) => void
  select: (id: string) => void
  markCalled: (classId: string, name: string) => void
  resetCalled: (classId: string) => void
  setNoRepeat: (value: boolean) => void
  setTeams: (groups: { name: string; members: string[] }[]) => void
  addPoints: (teamId: string, points: number) => void
  resetScores: () => void
}

export const useClassStore = create<ClassState>()(
  persist(
    (set, get) => ({
      classes: [],
      activeId: null,
      called: {},
      noRepeat: true,
      teams: [],
      save: ({ id, name, students }) => {
        const next = { id: id ?? `${Date.now()}`, name, students: parseNames(students) }
        const exists = get().classes.some((item) => item.id === next.id)
        set({
          classes: exists
            ? get().classes.map((item) => (item.id === next.id ? next : item))
            : [...get().classes, next],
          activeId: next.id,
          called: { ...get().called, [next.id]: [] },
        })
        return next.id
      },
      remove: (id) => {
        const classes = get().classes.filter((item) => item.id !== id)
        const { [id]: _removed, ...called } = get().called
        set({
          classes,
          called,
          activeId: get().activeId === id ? (classes[0]?.id ?? null) : get().activeId,
        })
      },
      select: (activeId) => set({ activeId }),
      markCalled: (classId, name) =>
        set({ called: { ...get().called, [classId]: [...(get().called[classId] ?? []), name] } }),
      resetCalled: (classId) => set({ called: { ...get().called, [classId]: [] } }),
      setNoRepeat: (noRepeat) => set({ noRepeat }),
      setTeams: (groups) =>
        set({
          teams: groups.map((group, index) => ({
            id: `${Date.now()}-${index}`,
            emoji: TEAM_EMOJIS[index % TEAM_EMOJIS.length]!,
            name: group.name,
            members: group.members,
            score: 0,
          })),
        }),
      addPoints: (teamId, points) =>
        set({
          teams: get().teams.map((team) =>
            team.id === teamId ? { ...team, score: team.score + points } : team,
          ),
        }),
      resetScores: () => set({ teams: get().teams.map((team) => ({ ...team, score: 0 })) }),
    }),
    { name: 'classes', storage: createJSONStorage(() => zustandStorage) },
  ),
)

/** The selected class, falling back to the first one */
export function useActiveClass() {
  const classes = useClassStore((state) => state.classes)
  const activeId = useClassStore((state) => state.activeId)
  return classes.find((item) => item.id === activeId) ?? classes[0]
}

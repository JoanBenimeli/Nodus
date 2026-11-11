import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage, uid } from './storage';

/** A workout day / muscle group, e.g. Push, Pull, Legs or Upper body. */
export type Group = {
  id: string;
  name: string;
  color: string;
  days: number[]; // weekdays it is scheduled on, 0 = Monday ... 6 = Sunday
};

export type Exercise = {
  id: string;
  groupId: string;
  name: string;
  sets: number;
  reps: number;
  weight: number; // kg, current target
  note?: string;
};

/** What was actually done on a day: a snapshot of the targets at the time. */
export type SetLog = { sets: number; reps: number; weight: number };

type GymState = {
  groups: Group[];
  exercises: Exercise[];
  logs: Record<string, Record<string, SetLog>>; // dateKey -> exerciseId -> done
  addGroup: (g: Omit<Group, 'id'>) => Group;
  updateGroup: (id: string, g: Omit<Group, 'id'>) => void;
  removeGroup: (id: string) => void;
  addExercise: (e: Omit<Exercise, 'id'>) => void;
  updateExercise: (id: string, e: Omit<Exercise, 'id'>) => void;
  removeExercise: (id: string) => void;
  toggleDone: (exerciseId: string, dateKey: string) => void;
};

const dropExercises = (logs: GymState['logs'], ids: Set<string>) =>
  Object.fromEntries(
    Object.entries(logs).map(([k, day]) => [k, Object.fromEntries(Object.entries(day).filter(([id]) => !ids.has(id)))]),
  );

export const useGymStore = create<GymState>()(
  persist(
    (set) => ({
      groups: [
        { id: 'g1', name: 'Push', color: '#FF7A45', days: [] },
        { id: 'g2', name: 'Pull', color: '#3D8BFF', days: [] },
        { id: 'g3', name: 'Piernas', color: '#19C39B', days: [] },
      ],
      exercises: [
        { id: 'e1', groupId: 'g1', name: 'Press banca', sets: 4, reps: 8, weight: 60 },
        { id: 'e2', groupId: 'g1', name: 'Press militar', sets: 3, reps: 10, weight: 30 },
        { id: 'e3', groupId: 'g2', name: 'Remo con barra', sets: 4, reps: 8, weight: 50 },
        { id: 'e4', groupId: 'g3', name: 'Sentadilla', sets: 4, reps: 6, weight: 80 },
      ],
      logs: {},
      addGroup: (g) => {
        const created = { ...g, id: uid() };
        set((s) => ({ groups: [...s.groups, created] }));
        return created;
      },
      updateGroup: (id, g) => set((s) => ({ groups: s.groups.map((x) => (x.id === id ? { ...g, id } : x)) })),
      removeGroup: (id) =>
        set((s) => {
          const gone = new Set(s.exercises.filter((e) => e.groupId === id).map((e) => e.id));
          return {
            groups: s.groups.filter((g) => g.id !== id),
            exercises: s.exercises.filter((e) => e.groupId !== id),
            logs: dropExercises(s.logs, gone),
          };
        }),
      addExercise: (e) => set((s) => ({ exercises: [...s.exercises, { ...e, id: uid() }] })),
      updateExercise: (id, e) =>
        set((s) => ({ exercises: s.exercises.map((x) => (x.id === id ? { ...e, id } : x)) })),
      removeExercise: (id) =>
        set((s) => ({
          exercises: s.exercises.filter((e) => e.id !== id),
          logs: dropExercises(s.logs, new Set([id])),
        })),
      toggleDone: (exerciseId, dateKey) =>
        set((s) => {
          const day = { ...(s.logs[dateKey] ?? {}) };
          if (day[exerciseId]) {
            delete day[exerciseId];
          } else {
            const ex = s.exercises.find((e) => e.id === exerciseId);
            if (!ex) return s;
            day[exerciseId] = { sets: ex.sets, reps: ex.reps, weight: ex.weight };
          }
          return { logs: { ...s.logs, [dateKey]: day } };
        }),
    }),
    { name: 'nodus-gym', storage },
  ),
);

/** Most recent completed session of an exercise strictly before `dateKey`. */
export function lastPerformance(logs: GymState['logs'], exerciseId: string, dateKey: string) {
  const day = Object.keys(logs)
    .filter((k) => k < dateKey && logs[k][exerciseId])
    .sort()
    .pop();
  return day ? { date: day, ...logs[day][exerciseId] } : null;
}

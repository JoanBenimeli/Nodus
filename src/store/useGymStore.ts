import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { storage, uid } from './storage';
import { findCatalogExercise, getCatalogExercise, GYM_MUSCLE_GROUPS, type MuscleGroup, type TrackingType } from '../data/gymExerciseCatalog';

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
  bodyPart?: string;
  catalogId?: string;
  muscleGroup?: MuscleGroup;
  referenceMultiplier?: number;
  trackingType?: TrackingType;
  note?: string;
};

/** What was actually done on a day: a snapshot of the targets at the time. */
export type SetLog = { sets: number; reps: number; weight: number };
export type StrengthPoint = { id: string; exerciseId: string; createdAt: number; reps: number; weight: number };
export type CardioInterval = { id: string; intensity: string; durationSeconds: number };
export type CardioPlan = { id: string; name: string; intervals: CardioInterval[]; cycles: number };

type GymState = {
  groups: Group[];
  exercises: Exercise[];
  logs: Record<string, Record<string, SetLog>>; // dateKey -> exerciseId -> done
  strengthHistory: StrengthPoint[];
  cardioPlans: CardioPlan[];
  bodyWeightKg: number;
  profileSex: 'male' | 'female' | null;
  profileAge: number | null;
  profileHeightCm: number | null;
  profileBodyFatPercent: number | null;
  profileActivityFactor: 1.2 | 1.375 | 1.55 | 1.725 | 1.9;
  addGroup: (g: Omit<Group, 'id'>) => Group;
  updateGroup: (id: string, g: Omit<Group, 'id'>) => void;
  removeGroup: (id: string) => void;
  addExercise: (e: Omit<Exercise, 'id'>) => Exercise;
  updateExercise: (id: string, e: Omit<Exercise, 'id'>) => void;
  removeExercise: (id: string) => void;
  toggleDone: (exerciseId: string, dateKey: string) => void;
  addCardioPlan: (plan: Omit<CardioPlan, 'id'>) => void;
  updateCardioPlan: (id: string, plan: Omit<CardioPlan, 'id'>) => void;
  removeCardioPlan: (id: string) => void;
  setBodyWeight: (weight: number) => void;
  setProfile: (profile: Pick<GymState, 'profileSex' | 'profileAge' | 'profileHeightCm' | 'profileBodyFatPercent' | 'profileActivityFactor'>) => void;
};

const DEFAULT_GROUPS: Group[] = [
  { id: 'g1', name: 'Push', color: '#FF7A45', days: [] },
  { id: 'g2', name: 'Pull', color: '#3D8BFF', days: [] },
  { id: 'g3', name: 'Piernas', color: '#19C39B', days: [] },
];

const migrateExercise = (value: unknown): Exercise | null => {
  if (!value || typeof value !== 'object') return null;
  const raw = value as Partial<Exercise>;
  if (!raw.id || !raw.groupId || !raw.name) return null;
  const catalog = getCatalogExercise(raw.catalogId) ?? findCatalogExercise(raw.name);
  const oldMuscle = `${raw.muscleGroup ?? raw.bodyPart ?? ''}`.toLocaleLowerCase('es');
  const muscleGroup: MuscleGroup | undefined = catalog?.muscleGroup
    ?? GYM_MUSCLE_GROUPS.find((part) => part.toLocaleLowerCase('es') === oldMuscle)
    ?? (oldMuscle === 'hombros' ? 'Hombro' : oldMuscle === 'piernas' || oldMuscle === 'gluteos' || oldMuscle === 'gemelos' ? 'Pierna' : undefined);
  const safeNumber = (candidate: unknown, fallback: number, minimum: number) => {
    const number = Number(candidate);
    return Number.isFinite(number) && number >= minimum ? number : fallback;
  };
  return {
    ...raw,
    id: String(raw.id),
    groupId: String(raw.groupId),
    name: catalog?.name ?? String(raw.name),
    sets: Math.round(safeNumber(raw.sets, 3, 1)),
    reps: Math.round(safeNumber(raw.reps, 10, 1)),
    weight: safeNumber(raw.weight, 0, 0),
    note: typeof raw.note === 'string' ? raw.note : undefined,
    bodyPart: typeof raw.bodyPart === 'string' ? raw.bodyPart : muscleGroup,
    ...(catalog ? {
      catalogId: catalog.id,
      muscleGroup: catalog.muscleGroup,
      bodyPart: catalog.muscleGroup,
      referenceMultiplier: catalog.referenceMultiplier,
      trackingType: catalog.trackingType,
    } : muscleGroup ? { muscleGroup } : {}),
  } as Exercise;
};

function migrateGymState(persisted: unknown): GymState {
  const old = persisted && typeof persisted === 'object' ? persisted as Partial<GymState> : {};
  const exercises = Array.isArray(old.exercises)
    ? old.exercises.map(migrateExercise).filter((exercise): exercise is Exercise => exercise !== null)
    : [];
  const strengthHistory = Array.isArray(old.strengthHistory)
    ? old.strengthHistory.filter((point): point is StrengthPoint => !!point && typeof point === 'object'
      && typeof (point as StrengthPoint).exerciseId === 'string'
      && Number.isFinite((point as StrengthPoint).createdAt)
      && Number.isFinite((point as StrengthPoint).weight) && (point as StrengthPoint).weight >= 0
      && Number.isFinite((point as StrengthPoint).reps) && (point as StrengthPoint).reps > 0)
    : [];
  const groups = Array.isArray(old.groups) ? old.groups.filter((group): group is Group => !!group && typeof group === 'object'
    && typeof (group as Group).id === 'string' && typeof (group as Group).name === 'string')
    .map((group) => ({
      ...group,
      color: typeof group.color === 'string' ? group.color : '#19C39B',
      days: Array.isArray(group.days) ? group.days.filter((day) => Number.isInteger(day) && day >= 0 && day <= 6) : [],
    })) : undefined;
  const logs: GymState['logs'] = {};
  if (old.logs && typeof old.logs === 'object') {
    for (const [date, day] of Object.entries(old.logs)) {
      if (!day || typeof day !== 'object') continue;
      const cleanDay: Record<string, SetLog> = {};
      for (const [exerciseId, value] of Object.entries(day)) {
        if (!value || typeof value !== 'object') continue;
        const log = value as SetLog;
        if ([log.sets, log.reps, log.weight].every(Number.isFinite) && log.sets > 0 && log.reps > 0 && log.weight >= 0) {
          cleanDay[exerciseId] = { sets: log.sets, reps: log.reps, weight: log.weight };
        }
      }
      if (Object.keys(cleanDay).length) logs[date] = cleanDay;
    }
  }
  return {
    ...old,
    exercises,
    strengthHistory,
    bodyWeightKg: Number.isFinite(old.bodyWeightKg) && Number(old.bodyWeightKg) > 0 ? Number(old.bodyWeightKg) : 88,
    profileSex: old.profileSex === 'male' || old.profileSex === 'female' ? old.profileSex : null,
    profileAge: Number.isFinite(old.profileAge) && Number(old.profileAge) > 0 ? Number(old.profileAge) : null,
    profileHeightCm: Number.isFinite(old.profileHeightCm) && Number(old.profileHeightCm) > 0 ? Number(old.profileHeightCm) : null,
    profileBodyFatPercent: Number.isFinite(old.profileBodyFatPercent) && Number(old.profileBodyFatPercent) >= 0 && Number(old.profileBodyFatPercent) <= 100 ? Number(old.profileBodyFatPercent) : null,
    profileActivityFactor: [1.2, 1.375, 1.55, 1.725, 1.9].includes(Number(old.profileActivityFactor))
      ? Number(old.profileActivityFactor) as GymState['profileActivityFactor'] : 1.55,
    groups: groups ?? DEFAULT_GROUPS.map((group) => ({ ...group, days: [...group.days] })),
    logs,
    cardioPlans: Array.isArray(old.cardioPlans) ? old.cardioPlans : [],
  } as GymState;
}

const dropExercises = (logs: GymState['logs'], ids: Set<string>) =>
  Object.fromEntries(
    Object.entries(logs).map(([k, day]) => [k, Object.fromEntries(Object.entries(day).filter(([id]) => !ids.has(id)))]),
  );

export const useGymStore = create<GymState>()(
  persist(
    (set) => ({
      groups: DEFAULT_GROUPS.map((group) => ({ ...group, days: [...group.days] })),
      exercises: [
        { id: 'e1', groupId: 'g1', catalogId: 'chest-bench-press', name: 'Press banca con barra', sets: 4, reps: 8, weight: 60, bodyPart: 'Pecho', muscleGroup: 'Pecho', referenceMultiplier: 1.25, trackingType: 'standard' },
        { id: 'e2', groupId: 'g1', catalogId: 'shoulder-overhead-press', name: 'Press militar con barra', sets: 3, reps: 10, weight: 30, bodyPart: 'Hombro', muscleGroup: 'Hombro', referenceMultiplier: 0.8, trackingType: 'standard' },
        { id: 'e3', groupId: 'g2', catalogId: 'back-barbell-row', name: 'Remo con barra', sets: 4, reps: 8, weight: 50, bodyPart: 'Espalda', muscleGroup: 'Espalda', referenceMultiplier: 0.9, trackingType: 'standard' },
        { id: 'e4', groupId: 'g3', catalogId: 'leg-back-squat', name: 'Sentadilla trasera con barra', sets: 4, reps: 6, weight: 80, bodyPart: 'Pierna', muscleGroup: 'Pierna', referenceMultiplier: 1.75, trackingType: 'standard' },
      ],
      logs: {},
      strengthHistory: [],
      cardioPlans: [],
      bodyWeightKg: 88,
      profileSex: null,
      profileAge: null,
      profileHeightCm: null,
      profileBodyFatPercent: null,
      profileActivityFactor: 1.55,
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
            strengthHistory: s.strengthHistory.filter((point) => !gone.has(point.exerciseId)),
          };
        }),
      addExercise: (e) => {
        const exercise = { ...e, id: uid() };
        set((s) => ({ exercises: [...s.exercises, exercise] }));
        return exercise;
      },
      updateExercise: (id, e) =>
        set((s) => {
          const previous = s.exercises.find((x) => x.id === id);
          const changed = previous && (previous.reps !== e.reps || previous.weight !== e.weight);
          const createdAt = Date.now();
          const history = s.strengthHistory.filter((point) => point.exerciseId === id);
          const newPoints = changed
            ? [
                ...(history.length ? [] : [{ id: uid(), exerciseId: id, createdAt: createdAt - 1, reps: previous.reps, weight: previous.weight }]),
                { id: uid(), exerciseId: id, createdAt, reps: e.reps, weight: e.weight },
              ]
            : [];
          return {
            exercises: s.exercises.map((x) => (x.id === id ? { ...e, id } : x)),
            ...(changed ? { strengthHistory: [...s.strengthHistory, ...newPoints] } : {}),
          };
        }),
      removeExercise: (id) =>
        set((s) => ({
          exercises: s.exercises.filter((e) => e.id !== id),
          logs: dropExercises(s.logs, new Set([id])),
          strengthHistory: s.strengthHistory.filter((point) => point.exerciseId !== id),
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
      addCardioPlan: (plan) => set((s) => ({ cardioPlans: [...s.cardioPlans, { ...plan, id: uid() }] })),
      updateCardioPlan: (id, plan) => set((s) => ({ cardioPlans: s.cardioPlans.map((x) => x.id === id ? { ...plan, id } : x) })),
      removeCardioPlan: (id) => set((s) => ({ cardioPlans: s.cardioPlans.filter((x) => x.id !== id) })),
      setBodyWeight: (weight) => set({ bodyWeightKg: Math.max(1, Math.min(400, weight)) }),
      setProfile: (profile) => set(profile),
    }),
    { name: 'nodus-gym', storage, version: 1, migrate: (state) => migrateGymState(state) },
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

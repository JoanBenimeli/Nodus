export type MuscleGroup = 'Pecho' | 'Espalda' | 'Pierna' | 'Hombro' | 'Bíceps' | 'Tríceps' | 'Core';
export type TrackingType = 'standard' | 'dumbbell_each' | 'bodyweight';

export type CatalogExercise = {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  referenceMultiplier: number;
  trackingType: TrackingType;
};

export const GYM_MUSCLE_GROUPS: MuscleGroup[] = [
  'Pecho', 'Espalda', 'Pierna', 'Hombro', 'Bíceps', 'Tríceps', 'Core',
];

/** Catálogo cerrado de 98 ejercicios, con 14 opciones por grupo muscular. */
export const GYM_EXERCISE_CATALOG: CatalogExercise[] = [
  { id: 'chest-bench-press', name: 'Press banca con barra', muscleGroup: 'Pecho', referenceMultiplier: 1.25, trackingType: 'standard' },
  { id: 'chest-incline-barbell-press', name: 'Press inclinado con barra', muscleGroup: 'Pecho', referenceMultiplier: 0.95, trackingType: 'standard' },
  { id: 'chest-decline-barbell-press', name: 'Press declinado con barra', muscleGroup: 'Pecho', referenceMultiplier: 1.05, trackingType: 'standard' },
  { id: 'chest-dumbbell-press', name: 'Press banca con mancuernas', muscleGroup: 'Pecho', referenceMultiplier: 0.45, trackingType: 'dumbbell_each' },
  { id: 'chest-incline-dumbbell-press', name: 'Press inclinado con mancuernas', muscleGroup: 'Pecho', referenceMultiplier: 0.35, trackingType: 'dumbbell_each' },
  { id: 'chest-machine-press', name: 'Press de pecho en máquina', muscleGroup: 'Pecho', referenceMultiplier: 1.05, trackingType: 'standard' },
  { id: 'chest-smith-press', name: 'Press banca en multipower', muscleGroup: 'Pecho', referenceMultiplier: 1.1, trackingType: 'standard' },
  { id: 'chest-cable-fly', name: 'Cruce de poleas', muscleGroup: 'Pecho', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'chest-pec-deck', name: 'Aperturas en máquina', muscleGroup: 'Pecho', referenceMultiplier: 0.5, trackingType: 'standard' },
  { id: 'chest-cable-fly-low', name: 'Cruce de poleas de abajo arriba', muscleGroup: 'Pecho', referenceMultiplier: 0.25, trackingType: 'standard' },
  { id: 'chest-cable-fly-high', name: 'Cruce de poleas de arriba abajo', muscleGroup: 'Pecho', referenceMultiplier: 0.25, trackingType: 'standard' },
  { id: 'chest-push-up', name: 'Flexiones', muscleGroup: 'Pecho', referenceMultiplier: 1.05, trackingType: 'bodyweight' },
  { id: 'chest-dumbbell-pullover', name: 'Pullover con mancuerna', muscleGroup: 'Pecho', referenceMultiplier: 0.35, trackingType: 'dumbbell_each' },
  { id: 'chest-incline-machine-press', name: 'Press inclinado en máquina', muscleGroup: 'Pecho', referenceMultiplier: 0.9, trackingType: 'standard' },

  { id: 'back-deadlift', name: 'Peso muerto convencional', muscleGroup: 'Espalda', referenceMultiplier: 1.75, trackingType: 'standard' },
  { id: 'back-barbell-row', name: 'Remo con barra', muscleGroup: 'Espalda', referenceMultiplier: 0.9, trackingType: 'standard' },
  { id: 'back-pull-up', name: 'Dominadas', muscleGroup: 'Espalda', referenceMultiplier: 1.65, trackingType: 'bodyweight' },
  { id: 'back-chin-up', name: 'Dominadas supinas', muscleGroup: 'Espalda', referenceMultiplier: 1.55, trackingType: 'bodyweight' },
  { id: 'back-lat-pulldown', name: 'Jalón al pecho', muscleGroup: 'Espalda', referenceMultiplier: 0.9, trackingType: 'standard' },
  { id: 'back-seated-row', name: 'Remo sentado en polea', muscleGroup: 'Espalda', referenceMultiplier: 0.8, trackingType: 'standard' },
  { id: 'back-dumbbell-row', name: 'Remo con mancuerna a una mano', muscleGroup: 'Espalda', referenceMultiplier: 0.45, trackingType: 'dumbbell_each' },
  { id: 'back-t-bar-row', name: 'Remo en barra T', muscleGroup: 'Espalda', referenceMultiplier: 0.85, trackingType: 'standard' },
  { id: 'back-chest-supported-row', name: 'Remo con pecho apoyado', muscleGroup: 'Espalda', referenceMultiplier: 0.75, trackingType: 'standard' },
  { id: 'back-one-arm-cable-row', name: 'Remo unilateral en polea', muscleGroup: 'Espalda', referenceMultiplier: 0.4, trackingType: 'standard' },
  { id: 'back-straight-arm-pulldown', name: 'Jalón con brazos rectos', muscleGroup: 'Espalda', referenceMultiplier: 0.55, trackingType: 'standard' },
  { id: 'back-machine-row', name: 'Remo en máquina', muscleGroup: 'Espalda', referenceMultiplier: 0.9, trackingType: 'standard' },
  { id: 'back-rack-pull', name: 'Peso muerto desde soportes', muscleGroup: 'Espalda', referenceMultiplier: 2.0, trackingType: 'standard' },
  { id: 'back-pullover-machine', name: 'Pullover en máquina', muscleGroup: 'Espalda', referenceMultiplier: 0.65, trackingType: 'standard' },

  { id: 'leg-back-squat', name: 'Sentadilla trasera con barra', muscleGroup: 'Pierna', referenceMultiplier: 1.75, trackingType: 'standard' },
  { id: 'leg-front-squat', name: 'Sentadilla frontal', muscleGroup: 'Pierna', referenceMultiplier: 1.25, trackingType: 'standard' },
  { id: 'leg-leg-press', name: 'Prensa de piernas', muscleGroup: 'Pierna', referenceMultiplier: 3.0, trackingType: 'standard' },
  { id: 'leg-hack-squat', name: 'Sentadilla hack', muscleGroup: 'Pierna', referenceMultiplier: 1.8, trackingType: 'standard' },
  { id: 'leg-romanian-deadlift', name: 'Peso muerto rumano', muscleGroup: 'Pierna', referenceMultiplier: 1.5, trackingType: 'standard' },
  { id: 'leg-leg-extension', name: 'Extensión de cuádriceps', muscleGroup: 'Pierna', referenceMultiplier: 1.25, trackingType: 'standard' },
  { id: 'leg-seated-curl', name: 'Curl femoral sentado', muscleGroup: 'Pierna', referenceMultiplier: 1.0, trackingType: 'standard' },
  { id: 'leg-lying-curl', name: 'Curl femoral tumbado', muscleGroup: 'Pierna', referenceMultiplier: 0.9, trackingType: 'standard' },
  { id: 'leg-bulgarian-split-squat', name: 'Sentadilla búlgara', muscleGroup: 'Pierna', referenceMultiplier: 0.4, trackingType: 'dumbbell_each' },
  { id: 'leg-lunge', name: 'Zancadas con mancuernas', muscleGroup: 'Pierna', referenceMultiplier: 0.3, trackingType: 'dumbbell_each' },
  { id: 'leg-hip-thrust', name: 'Hip thrust con barra', muscleGroup: 'Pierna', referenceMultiplier: 1.8, trackingType: 'standard' },
  { id: 'leg-calf-raise', name: 'Elevación de gemelos de pie', muscleGroup: 'Pierna', referenceMultiplier: 1.8, trackingType: 'standard' },
  { id: 'leg-goblet-squat', name: 'Sentadilla goblet', muscleGroup: 'Pierna', referenceMultiplier: 0.45, trackingType: 'dumbbell_each' },
  { id: 'leg-step-up', name: 'Subida al cajón con mancuernas', muscleGroup: 'Pierna', referenceMultiplier: 0.3, trackingType: 'dumbbell_each' },

  { id: 'shoulder-overhead-press', name: 'Press militar con barra', muscleGroup: 'Hombro', referenceMultiplier: 0.8, trackingType: 'standard' },
  { id: 'shoulder-dumbbell-press', name: 'Press de hombros con mancuernas', muscleGroup: 'Hombro', referenceMultiplier: 0.32, trackingType: 'dumbbell_each' },
  { id: 'shoulder-lateral-raise', name: 'Elevaciones laterales con mancuernas', muscleGroup: 'Hombro', referenceMultiplier: 0.18, trackingType: 'dumbbell_each' },
  { id: 'shoulder-front-raise', name: 'Elevaciones frontales con mancuernas', muscleGroup: 'Hombro', referenceMultiplier: 0.16, trackingType: 'dumbbell_each' },
  { id: 'shoulder-rear-delt-fly', name: 'Pájaros con mancuernas', muscleGroup: 'Hombro', referenceMultiplier: 0.16, trackingType: 'dumbbell_each' },
  { id: 'shoulder-arnold-press', name: 'Press Arnold', muscleGroup: 'Hombro', referenceMultiplier: 0.28, trackingType: 'dumbbell_each' },
  { id: 'shoulder-upright-row', name: 'Remo al mentón', muscleGroup: 'Hombro', referenceMultiplier: 0.55, trackingType: 'standard' },
  { id: 'shoulder-cable-lateral', name: 'Elevación lateral en polea', muscleGroup: 'Hombro', referenceMultiplier: 0.12, trackingType: 'standard' },
  { id: 'shoulder-machine-press', name: 'Press de hombros en máquina', muscleGroup: 'Hombro', referenceMultiplier: 0.7, trackingType: 'standard' },
  { id: 'shoulder-face-pull', name: 'Face pull', muscleGroup: 'Hombro', referenceMultiplier: 0.45, trackingType: 'standard' },
  { id: 'shoulder-reverse-pec-deck', name: 'Aperturas inversas en máquina', muscleGroup: 'Hombro', referenceMultiplier: 0.45, trackingType: 'standard' },
  { id: 'shoulder-landmine-press', name: 'Press landmine', muscleGroup: 'Hombro', referenceMultiplier: 0.6, trackingType: 'standard' },
  { id: 'shoulder-cable-front-raise', name: 'Elevación frontal en polea', muscleGroup: 'Hombro', referenceMultiplier: 0.15, trackingType: 'standard' },
  { id: 'shoulder-dumbbell-shrug', name: 'Encogimientos con mancuernas', muscleGroup: 'Hombro', referenceMultiplier: 0.55, trackingType: 'dumbbell_each' },

  { id: 'biceps-barbell-curl', name: 'Curl de bíceps con barra', muscleGroup: 'Bíceps', referenceMultiplier: 0.45, trackingType: 'standard' },
  { id: 'biceps-ez-curl', name: 'Curl con barra Z', muscleGroup: 'Bíceps', referenceMultiplier: 0.4, trackingType: 'standard' },
  { id: 'biceps-dumbbell-curl', name: 'Curl alterno con mancuernas', muscleGroup: 'Bíceps', referenceMultiplier: 0.25, trackingType: 'dumbbell_each' },
  { id: 'biceps-hammer-curl', name: 'Curl martillo', muscleGroup: 'Bíceps', referenceMultiplier: 0.28, trackingType: 'dumbbell_each' },
  { id: 'biceps-preacher-curl', name: 'Curl predicador', muscleGroup: 'Bíceps', referenceMultiplier: 0.35, trackingType: 'standard' },
  { id: 'biceps-cable-curl', name: 'Curl de bíceps en polea', muscleGroup: 'Bíceps', referenceMultiplier: 0.35, trackingType: 'standard' },
  { id: 'biceps-concentration-curl', name: 'Curl concentrado', muscleGroup: 'Bíceps', referenceMultiplier: 0.18, trackingType: 'dumbbell_each' },
  { id: 'biceps-incline-curl', name: 'Curl inclinado con mancuernas', muscleGroup: 'Bíceps', referenceMultiplier: 0.2, trackingType: 'dumbbell_each' },
  { id: 'biceps-spider-curl', name: 'Curl spider', muscleGroup: 'Bíceps', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'biceps-reverse-curl', name: 'Curl inverso con barra', muscleGroup: 'Bíceps', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'biceps-cable-rope-curl', name: 'Curl con cuerda en polea', muscleGroup: 'Bíceps', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'biceps-crossbody-hammer', name: 'Curl martillo cruzado', muscleGroup: 'Bíceps', referenceMultiplier: 0.24, trackingType: 'dumbbell_each' },
  { id: 'biceps-machine-curl', name: 'Curl de bíceps en máquina', muscleGroup: 'Bíceps', referenceMultiplier: 0.35, trackingType: 'standard' },
  { id: 'biceps-bayesian-curl', name: 'Curl bayesiano en polea', muscleGroup: 'Bíceps', referenceMultiplier: 0.25, trackingType: 'standard' },

  { id: 'triceps-pushdown', name: 'Extensión de tríceps en polea', muscleGroup: 'Tríceps', referenceMultiplier: 0.55, trackingType: 'standard' },
  { id: 'triceps-rope-pushdown', name: 'Extensión de tríceps con cuerda', muscleGroup: 'Tríceps', referenceMultiplier: 0.5, trackingType: 'standard' },
  { id: 'triceps-overhead-cable', name: 'Extensión sobre la cabeza en polea', muscleGroup: 'Tríceps', referenceMultiplier: 0.35, trackingType: 'standard' },
  { id: 'triceps-skullcrusher', name: 'Press francés con barra Z', muscleGroup: 'Tríceps', referenceMultiplier: 0.45, trackingType: 'standard' },
  { id: 'triceps-close-grip-bench', name: 'Press banca con agarre cerrado', muscleGroup: 'Tríceps', referenceMultiplier: 0.9, trackingType: 'standard' },
  { id: 'triceps-dip', name: 'Fondos en paralelas', muscleGroup: 'Tríceps', referenceMultiplier: 1.5, trackingType: 'bodyweight' },
  { id: 'triceps-dumbbell-overhead', name: 'Extensión sobre la cabeza con mancuerna', muscleGroup: 'Tríceps', referenceMultiplier: 0.3, trackingType: 'dumbbell_each' },
  { id: 'triceps-dumbbell-kickback', name: 'Patada de tríceps con mancuerna', muscleGroup: 'Tríceps', referenceMultiplier: 0.15, trackingType: 'dumbbell_each' },
  { id: 'triceps-machine-extension', name: 'Extensión de tríceps en máquina', muscleGroup: 'Tríceps', referenceMultiplier: 0.55, trackingType: 'standard' },
  { id: 'triceps-single-arm-pushdown', name: 'Extensión unilateral en polea', muscleGroup: 'Tríceps', referenceMultiplier: 0.25, trackingType: 'standard' },
  { id: 'triceps-dumbbell-skullcrusher', name: 'Press francés con mancuernas', muscleGroup: 'Tríceps', referenceMultiplier: 0.2, trackingType: 'dumbbell_each' },
  { id: 'triceps-bench-dip', name: 'Fondos en banco', muscleGroup: 'Tríceps', referenceMultiplier: 0.75, trackingType: 'bodyweight' },
  { id: 'triceps-reverse-grip-pushdown', name: 'Extensión inversa en polea', muscleGroup: 'Tríceps', referenceMultiplier: 0.4, trackingType: 'standard' },
  { id: 'triceps-jm-press', name: 'Press JM', muscleGroup: 'Tríceps', referenceMultiplier: 0.75, trackingType: 'standard' },

  { id: 'core-cable-crunch', name: 'Crunch en polea', muscleGroup: 'Core', referenceMultiplier: 0.65, trackingType: 'standard' },
  { id: 'core-machine-crunch', name: 'Crunch en máquina', muscleGroup: 'Core', referenceMultiplier: 0.7, trackingType: 'standard' },
  { id: 'core-hanging-knee-raise', name: 'Elevación de rodillas colgado', muscleGroup: 'Core', referenceMultiplier: 1.1, trackingType: 'bodyweight' },
  { id: 'core-hanging-leg-raise', name: 'Elevación de piernas colgado', muscleGroup: 'Core', referenceMultiplier: 1.15, trackingType: 'bodyweight' },
  { id: 'core-ab-wheel', name: 'Rueda abdominal', muscleGroup: 'Core', referenceMultiplier: 1.0, trackingType: 'bodyweight' },
  { id: 'core-weighted-crunch', name: 'Crunch con disco', muscleGroup: 'Core', referenceMultiplier: 0.2, trackingType: 'bodyweight' },
  { id: 'core-weighted-sit-up', name: 'Abdominales con peso', muscleGroup: 'Core', referenceMultiplier: 0.25, trackingType: 'bodyweight' },
  { id: 'core-russian-twist', name: 'Giros rusos con peso', muscleGroup: 'Core', referenceMultiplier: 0.2, trackingType: 'dumbbell_each' },
  { id: 'core-pallof-press', name: 'Press Pallof', muscleGroup: 'Core', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'core-cable-woodchop', name: 'Leñador en polea', muscleGroup: 'Core', referenceMultiplier: 0.35, trackingType: 'standard' },
  { id: 'core-decline-sit-up', name: 'Abdominales en banco declinado', muscleGroup: 'Core', referenceMultiplier: 0.75, trackingType: 'bodyweight' },
  { id: 'core-reverse-crunch', name: 'Crunch inverso', muscleGroup: 'Core', referenceMultiplier: 0.8, trackingType: 'bodyweight' },
  { id: 'core-cable-rotation', name: 'Rotación de tronco en polea', muscleGroup: 'Core', referenceMultiplier: 0.3, trackingType: 'standard' },
  { id: 'core-weighted-knee-raise', name: 'Elevación de rodillas con lastre', muscleGroup: 'Core', referenceMultiplier: 0.2, trackingType: 'bodyweight' },
];

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const legacyAliases: Record<string, string> = {
  'press banca': 'chest-bench-press',
  'press de banca': 'chest-bench-press',
  'press inclinado': 'chest-incline-barbell-press',
  'press militar': 'shoulder-overhead-press',
  'press hombros': 'shoulder-overhead-press',
  'remo con barra': 'back-barbell-row',
  'remo barra': 'back-barbell-row',
  'sentadilla': 'leg-back-squat',
  'sentadilla con barra': 'leg-back-squat',
  'dominadas': 'back-pull-up',
  'fondos': 'triceps-dip',
  'curl biceps': 'biceps-barbell-curl',
  'curl de biceps': 'biceps-barbell-curl',
  'extension triceps polea': 'triceps-pushdown',
};

export function findCatalogExercise(name: string): CatalogExercise | undefined {
  const normalized = normalize(name);
  const aliasId = legacyAliases[normalized];
  return GYM_EXERCISE_CATALOG.find((exercise) => exercise.id === aliasId)
    ?? GYM_EXERCISE_CATALOG.find((exercise) => normalize(exercise.name) === normalized);
}

export function getCatalogExercise(id?: string): CatalogExercise | undefined {
  return id ? GYM_EXERCISE_CATALOG.find((exercise) => exercise.id === id) : undefined;
}

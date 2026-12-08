import { WorkoutExerciseTarget } from '../types';

export type NationalPresetLetter = 'A' | 'B' | 'C' | 'D' | 'E';

export interface NationalPresetTemplate {
  letter: NationalPresetLetter;
  shortTag: string;
  title: string;
  focus: string;
  exercises: WorkoutExerciseTarget[];
}

export const NATIONAL_GYM_PRESETS: NationalPresetTemplate[] = [
  {
    letter: 'A',
    shortTag: 'Peito/Tríc.',
    title: 'Peito & Tríceps',
    focus: 'Peitoral superior/médio e tríceps completo',
    exercises: [
      { exerciseId: 'supino-reto-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 40 },
      { exerciseId: 'supino-inclinado-halteres', sets: 3, reps: 10, restSeconds: 75, targetWeightKg: 16 },
      { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
      { exerciseId: 'crossover-polia-alta', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 15 },
      { exerciseId: 'triceps-pulley-corda', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 20 },
      { exerciseId: 'triceps-frances-polia', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 18 },
    ],
  },
  {
    letter: 'B',
    shortTag: 'Costas/Bíc.',
    title: 'Costas & Bíceps',
    focus: 'Dorsais, remadas e bíceps completo',
    exercises: [
      { exerciseId: 'puxada-alta-frente', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 40 },
      { exerciseId: 'remada-baixa-triangulo', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 35 },
      { exerciseId: 'remada-curvada-barra', sets: 3, reps: 10, restSeconds: 90, targetWeightKg: 30 },
      { exerciseId: 'pulldown-polia', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 20 },
      { exerciseId: 'rosca-direta-barra', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 20 },
      { exerciseId: 'rosca-martelo-halteres', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 10 },
    ],
  },
  {
    letter: 'C',
    shortTag: 'Pernas',
    title: 'Pernas & Panturrilha',
    focus: 'Quadríceps, posteriores e panturrilha',
    exercises: [
      { exerciseId: 'agachamento-livre-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 50 },
      { exerciseId: 'leg-press-45', sets: 4, reps: 12, restSeconds: 90, targetWeightKg: 120 },
      { exerciseId: 'cadeira-extensora', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 40 },
      { exerciseId: 'mesa-flexora', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 30 },
      { exerciseId: 'afundo-halteres', sets: 3, reps: 10, restSeconds: 75, targetWeightKg: 12 },
      { exerciseId: 'panturrilha-em-pe-maquina', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 40 },
    ],
  },
  {
    letter: 'D',
    shortTag: 'Ombro/Abd.',
    title: 'Ombros & Abdômen',
    focus: 'Deltoide anterior/lateral/posterior e core',
    exercises: [
      { exerciseId: 'desenvolvimento-halteres', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 14 },
      { exerciseId: 'elevacao-lateral-halteres', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 8 },
      { exerciseId: 'elevacao-frontal-polia', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 10 },
      { exerciseId: 'crucifixo-invertido-maquina', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 25 },
      { exerciseId: 'abdominal-polia-crunch', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 25 },
      { exerciseId: 'prancha-isometrica', sets: 3, reps: 45, restSeconds: 45, targetWeightKg: 0 },
    ],
  },
  {
    letter: 'E',
    shortTag: 'Glúteos',
    title: 'Glúteos & Posteriores',
    focus: 'Glúteo máximo/médio e cadeia posterior',
    exercises: [
      { exerciseId: 'elevacao-pelvica-barra', sets: 4, reps: 12, restSeconds: 75, targetWeightKg: 70 },
      { exerciseId: 'gluteo-coice-polia', sets: 4, reps: 15, restSeconds: 60, targetWeightKg: 15 },
      { exerciseId: 'cadeira-abdutora', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 45 },
      { exerciseId: 'stiff-halteres', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 16 },
      { exerciseId: 'afundo-bulgaro', sets: 3, reps: 10, restSeconds: 75, targetWeightKg: 10 },
      { exerciseId: 'cadeira-flexora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 35 },
    ],
  },
];

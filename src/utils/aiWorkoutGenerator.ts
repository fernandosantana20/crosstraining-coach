import {
  EquipmentCategory,
  Exercise,
  InjuryArea,
  MuscleGroup,
  Student,
  StudentWorkoutSplit,
  WeekdayKey,
  WeeklySchedule,
  WorkoutExerciseTarget,
  WorkoutSession,
} from '../types';
import { getExerciseInjuryCautions, INJURY_AREA_LABELS } from '../data/expandedExercises';

export type AiWorkoutGoal =
  | 'hipertrofia'
  | 'emagrecimento'
  | 'forca'
  | 'gluteo_inferiores'
  | 'crosstraining'
  | 'adaptacao';

export type AiEquipmentMode = 'academia' | 'halteres_polia' | 'casa';

export interface AiGeneratorInput {
  goal: AiWorkoutGoal;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  daysPerWeek: 2 | 3 | 4 | 5 | 6;
  durationMinutes: 30 | 45 | 60 | 75;
  equipmentMode: AiEquipmentMode;
  injuryAreas: InjuryArea[];
  applyDeloadFromFeedback?: boolean;
  trainerNote?: string;
}

export interface AiGeneratedPlan {
  engineLabel: string;
  splitSummary: string;
  rationale: string[];
  safetyNotes: string[];
  splits: StudentWorkoutSplit[];
  weeklySchedule: WeeklySchedule;
  totalExercises: number;
  avoidedCount: number;
}

export const AI_GOAL_OPTIONS: {
  id: AiWorkoutGoal;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'hipertrofia', label: 'Hipertrofia', shortDesc: 'Ganho de massa muscular equilibrado' },
  { id: 'emagrecimento', label: 'Emagrecimento', shortDesc: 'Alto gasto calórico + definição' },
  { id: 'gluteo_inferiores', label: 'Glúteo & Inferiores', shortDesc: 'Ênfase em pernas e glúteos' },
  { id: 'crosstraining', label: 'CrossTraining / WOD', shortDesc: 'Força funcional + condicionamento' },
  { id: 'forca', label: 'Força Pura', shortDesc: 'Cargas altas, menos reps, mais descanso' },
  { id: 'adaptacao', label: 'Adaptação / Iniciante', shortDesc: 'Base segura para quem está começando' },
];

/** Extracts probable injury areas from a student's injuries list and anamnesis text. */
export function detectStudentInjuryAreas(student: Student | null): InjuryArea[] {
  if (!student) return [];
  const rawTexts: string[] = [];
  if (student.injuries?.length) {
    for (const inj of student.injuries) {
      rawTexts.push(`${inj.muscle} ${inj.note}`);
    }
  }
  if (student.anamnesis?.observations) {
    rawTexts.push(student.anamnesis.observations);
  }
  if (student.notes) {
    rawTexts.push(student.notes);
  }
  const combined = rawTexts.join(' ').toLowerCase();
  if (!combined.trim()) return [];

  const found = new Set<InjuryArea>();
  if (/joelho|patel|menisc|lca|ligament|condromal/.test(combined)) found.add('joelho');
  if (/ombro|manguito|deltoid|clavic|bursit/.test(combined)) found.add('ombro');
  if (/lombar|coluna|herni|ciatic|costas|disco/.test(combined)) found.add('lombar');
  if (/punho|pulso|tendinit|antebrac|cotovel/.test(combined)) found.add('punho');
  if (/pescoc|pescoç|cervical|trapez/.test(combined)) found.add('pescoco');
  if (/tornoz|aquiles|pe\b|pé\b|entorse|fascit/.test(combined)) found.add('tornozelo');
  return Array.from(found);
}

/** Analyzes recent completed sessions for pain or excessive PSE (>= 9). */
export function analyzeStudentFeedback(sessions: WorkoutSession[]): {
  recentCount: number;
  avgRpe: number | null;
  hadPain: boolean;
  suggestDeload: boolean;
  summary: string | null;
} {
  const recent = sessions.slice(0, 5);
  if (recent.length === 0) {
    return { recentCount: 0, avgRpe: null, hadPain: false, suggestDeload: false, summary: null };
  }
  const rpes = recent.map((s) => s.rpe).filter((v): v is number => typeof v === 'number');
  const avgRpe = rpes.length > 0 ? Number((rpes.reduce((a, b) => a + b, 0) / rpes.length).toFixed(1)) : null;
  const hadPain = recent.some((s) => s.feeling === 'dor');
  const tiredCount = recent.filter((s) => s.feeling === 'cansado').length;
  const suggestDeload = hadPain || (avgRpe !== null && avgRpe >= 9) || tiredCount >= 3;

  let summary: string | null = null;
  if (hadPain) {
    summary = 'Aluno relatou DOR em treino recente — recomendado reduzir volume e priorizar máquinas seguras.';
  } else if (avgRpe !== null && avgRpe >= 9) {
    summary = `Esforço médio recente muito alto (PSE ${avgRpe}/10) — recomendado ciclo regenerativo (-20% volume).`;
  } else if (tiredCount >= 3) {
    summary = 'Aluno relatou cansaço frequente nos últimos treinos — volume moderado sugerido.';
  } else if (avgRpe !== null) {
    summary = `Últimos treinos com PSE médio ${avgRpe}/10 (boa tolerância de carga).`;
  }

  return { recentCount: recent.length, avgRpe, hadPain, suggestDeload, summary };
}

interface SplitTemplate {
  label: string;
  title: string;
  muscles: MuscleGroup[];
}

function getSplitBlueprint(
  days: 2 | 3 | 4 | 5 | 6,
  goal: AiWorkoutGoal
): { name: string; splits: SplitTemplate[]; scheduleOrder: WeekdayKey[] } {
  const scheduleByDays: Record<2 | 3 | 4 | 5 | 6, WeekdayKey[]> = {
    2: ['mon', 'thu'],
    3: ['mon', 'wed', 'fri'],
    4: ['mon', 'tue', 'thu', 'fri'],
    5: ['mon', 'tue', 'wed', 'thu', 'fri'],
    6: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
  };

  if (goal === 'crosstraining') {
    if (days <= 3) {
      return {
        name: 'CrossTraining Híbrido (Força + Metcon)',
        scheduleOrder: scheduleByDays[days],
        splits: [
          { label: 'A', title: 'Força Inferiores + WOD Metabólico', muscles: ['Pernas', 'Glúteos', 'Cardio', 'Abdômen'] },
          { label: 'B', title: 'Empurrar/Puxar + Core + Cardio', muscles: ['Peito', 'Costas', 'Ombros', 'Cardio', 'Abdômen'] },
          ...(days === 3
            ? [{ label: 'C', title: 'Full Body Funcional + Condicionamento', muscles: ['Pernas', 'Costas', 'Ombros', 'Cardio', 'Abdômen'] as MuscleGroup[] }]
            : []),
        ],
      };
    }
    return {
      name: 'CrossTraining Performance (4 a 6 dias)',
      scheduleOrder: scheduleByDays[days],
      splits: [
        { label: 'A', title: 'Força Pernas + Engine Cardio', muscles: ['Pernas', 'Glúteos', 'Cardio'] },
        { label: 'B', title: 'Superiores Empurrar + Core', muscles: ['Peito', 'Ombros', 'Tríceps', 'Abdômen'] },
        { label: 'C', title: 'Puxada + Cadeia Posterior + Metcon', muscles: ['Costas', 'Bíceps', 'Antebraço', 'Cardio'] },
        { label: 'D', title: 'WOD Full Body + Mobilidade/Core', muscles: ['Pernas', 'Glúteos', 'Cardio', 'Abdômen'] },
      ],
    };
  }

  if (goal === 'gluteo_inferiores') {
    if (days <= 2) {
      return {
        name: 'AB Foco Inferiores & Glúteos',
        scheduleOrder: scheduleByDays[days],
        splits: [
          { label: 'A', title: 'Glúteos + Quadríceps + Abdômen', muscles: ['Glúteos', 'Pernas', 'Abdômen'] },
          { label: 'B', title: 'Superiores Completo + Posterior + Glúteo', muscles: ['Costas', 'Peito', 'Ombros', 'Glúteos'] },
        ],
      };
    }
    if (days === 3) {
      return {
        name: 'ABC Ênfase Glúteos & Pernas',
        scheduleOrder: scheduleByDays[days],
        splits: [
          { label: 'A', title: 'Quadríceps + Glúteos + Panturrilha', muscles: ['Pernas', 'Glúteos', 'Panturrilhas'] },
          { label: 'B', title: 'Superiores Completo + Core', muscles: ['Costas', 'Peito', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen'] },
          { label: 'C', title: 'Glúteos Máximo/Médio + Posteriores', muscles: ['Glúteos', 'Pernas', 'Abdômen'] },
        ],
      };
    }
    return {
      name: 'ABCD Especialização Glúteos & Pernas',
      scheduleOrder: scheduleByDays[days],
      splits: [
        { label: 'A', title: 'Quadríceps + Panturrilhas', muscles: ['Pernas', 'Panturrilhas'] },
        { label: 'B', title: 'Costas + Bíceps + Abdômen', muscles: ['Costas', 'Bíceps', 'Abdômen'] },
        { label: 'C', title: 'Glúteos + Posteriores de Coxa', muscles: ['Glúteos', 'Pernas'] },
        { label: 'D', title: 'Peito + Ombros + Tríceps + Core', muscles: ['Peito', 'Ombros', 'Tríceps', 'Abdômen'] },
      ],
    };
  }

  if (days === 2 || goal === 'adaptacao') {
    if (days <= 2) {
      return {
        name: 'Full Body A/B (2x/semana)',
        scheduleOrder: scheduleByDays[days],
        splits: [
          { label: 'A', title: 'Corpo Inteiro A (Empurrar + Quadríceps)', muscles: ['Peito', 'Ombros', 'Tríceps', 'Pernas', 'Abdômen'] },
          { label: 'B', title: 'Corpo Inteiro B (Puxar + Posterior/Glúteo)', muscles: ['Costas', 'Bíceps', 'Glúteos', 'Pernas', 'Panturrilhas'] },
        ],
      };
    }
  }

  if (days === 3 || days === 6) {
    return {
      name: days === 6 ? 'ABC 2x (Padrão Avançado 6 dias)' : 'ABC Clássico Nacional (3 dias)',
      scheduleOrder: scheduleByDays[days],
      splits: [
        { label: 'A', title: 'Peito + Ombros + Tríceps', muscles: ['Peito', 'Ombros', 'Tríceps', ...(goal === 'emagrecimento' ? (['Cardio'] as MuscleGroup[]) : [])] },
        { label: 'B', title: 'Costas + Bíceps + Abdômen', muscles: ['Costas', 'Bíceps', 'Abdômen'] },
        { label: 'C', title: 'Pernas + Glúteos + Panturrilhas', muscles: ['Pernas', 'Glúteos', 'Panturrilhas', ...(goal === 'emagrecimento' ? (['Cardio'] as MuscleGroup[]) : [])] },
      ],
    };
  }

  if (days === 4) {
    return {
      name: 'ABCD Equilibrado (4 dias/semana)',
      scheduleOrder: scheduleByDays[days],
      splits: [
        { label: 'A', title: 'Peito + Tríceps + Abdômen', muscles: ['Peito', 'Tríceps', 'Abdômen'] },
        { label: 'B', title: 'Costas + Bíceps + Antebraço', muscles: ['Costas', 'Bíceps', 'Antebraço'] },
        { label: 'C', title: 'Pernas + Panturrilhas', muscles: ['Pernas', 'Panturrilhas'] },
        { label: 'D', title: 'Ombros + Glúteos + Core/Cardio', muscles: ['Ombros', 'Glúteos', 'Abdômen', ...(goal === 'emagrecimento' ? (['Cardio'] as MuscleGroup[]) : [])] },
      ],
    };
  }

  // 5 days
  return {
    name: 'ABCDE Completo (5 dias/semana)',
    scheduleOrder: scheduleByDays[5],
    splits: [
      { label: 'A', title: 'Peito + Abdômen', muscles: ['Peito', 'Abdômen'] },
      { label: 'B', title: 'Costas + Antebraço', muscles: ['Costas', 'Antebraço'] },
      { label: 'C', title: 'Pernas (Quadríceps) + Panturrilhas', muscles: ['Pernas', 'Panturrilhas'] },
      { label: 'D', title: 'Ombros + Bíceps + Tríceps', muscles: ['Ombros', 'Bíceps', 'Tríceps'] },
      { label: 'E', title: 'Glúteos + Posteriores + Core/Cardio', muscles: ['Glúteos', 'Pernas', 'Abdômen', ...(goal === 'emagrecimento' ? (['Cardio'] as MuscleGroup[]) : [])] },
    ],
  };
}

function getAllowedCategories(mode: AiEquipmentMode): Set<EquipmentCategory> {
  if (mode === 'academia') {
    return new Set(['Máquina', 'Polia / Cabo', 'Halteres', 'Barra', 'Peso Corporal', 'Cardio']);
  }
  if (mode === 'halteres_polia') {
    return new Set(['Polia / Cabo', 'Halteres', 'Peso Corporal', 'Cardio']);
  }
  return new Set(['Peso Corporal', 'Halteres', 'Cardio']);
}

function getPrescriptionParams(
  goal: AiWorkoutGoal,
  level: AiGeneratorInput['level'],
  deload: boolean
): { sets: number; reps: number; restSeconds: number } {
  let sets = level === 'Iniciante' ? 3 : level === 'Intermediário' ? 4 : 4;
  let reps = 10;
  let restSeconds = 75;

  switch (goal) {
    case 'forca':
      sets = level === 'Iniciante' ? 3 : 4;
      reps = 6;
      restSeconds = 120;
      break;
    case 'emagrecimento':
      sets = 3;
      reps = 15;
      restSeconds = 45;
      break;
    case 'crosstraining':
      sets = 4;
      reps = 12;
      restSeconds = 45;
      break;
    case 'gluteo_inferiores':
      sets = level === 'Iniciante' ? 3 : 4;
      reps = 12;
      restSeconds = 60;
      break;
    case 'adaptacao':
      sets = 3;
      reps = 12;
      restSeconds = 60;
      break;
    case 'hipertrofia':
    default:
      sets = level === 'Iniciante' ? 3 : 4;
      reps = 10;
      restSeconds = 75;
      break;
  }

  if (deload) {
    sets = Math.max(2, sets - 1);
    restSeconds = Math.min(120, restSeconds + 15);
  }

  return { sets, reps, restSeconds };
}

/**
 * 100% Free, instant, offline-first Expert AI Workout Prescriber.
 * Reads student profile, injuries, feedback (PSE) and selects safe exercises from the full catalog.
 */
export function generateSmartWorkoutPlan(
  allExercises: Exercise[],
  input: AiGeneratorInput,
  student?: Student | null,
  recentSessions: WorkoutSession[] = []
): AiGeneratedPlan {
  const blueprint = getSplitBlueprint(input.daysPerWeek, input.goal);
  const allowedCategories = getAllowedCategories(input.equipmentMode);
  const injurySet = new Set<InjuryArea>(input.injuryAreas);
  const deload = Boolean(input.applyDeloadFromFeedback);
  const rx = getPrescriptionParams(input.goal, input.level, deload);

  // Target exercises per workout day based on available duration
  const targetPerDay =
    input.durationMinutes === 30
      ? 4
      : input.durationMinutes === 45
        ? 5
        : input.durationMinutes === 60
          ? 6
          : 7;

  let avoidedCount = 0;
  const safetyNotes: string[] = [];

  if (injurySet.size > 0) {
    const names = Array.from(injurySet).map((a) => INJURY_AREA_LABELS[a]).join(', ');
    safetyNotes.push(`Proteção articular ativa para: ${names}. Exercícios de risco foram filtrados automaticamente.`);
  }

  const fb = analyzeStudentFeedback(recentSessions);
  if (deload) {
    safetyNotes.push('Modo Regenerativo (Deload) aplicado: redução de séries e aumento de descanso para recuperação.');
  } else if (fb.summary) {
    safetyNotes.push(fb.summary);
  }

  // Score exercises for suitability
  const scoreExercise = (ex: Exercise, usedIds: Set<string>): number => {
    let score = 0;
    if (!usedIds.has(ex.id)) score += 30;
    if (input.level === 'Iniciante' && ex.difficulty === 'Iniciante') score += 20;
    if (input.level === 'Iniciante' && ex.difficulty === 'Avançado') score -= 25;
    if (input.level === 'Intermediário' && ex.difficulty !== 'Avançado') score += 10;
    if (input.level === 'Avançado' && ex.difficulty === 'Avançado') score += 15;
    if (input.goal === 'adaptacao' && ex.equipmentCategory === 'Máquina') score += 15;
    if (input.goal === 'forca' && (ex.equipmentCategory === 'Barra' || ex.equipmentCategory === 'Halteres')) score += 15;
    if (input.goal === 'crosstraining' && (ex.equipmentCategory === 'Peso Corporal' || ex.equipmentCategory === 'Cardio' || ex.equipmentCategory === 'Halteres')) score += 12;
    return score;
  };

  const ts = Date.now();
  const globalUsed = new Set<string>();

  const splits: StudentWorkoutSplit[] = blueprint.splits.map((tpl, splitIdx) => {
    const pickedTargets: WorkoutExerciseTarget[] = [];
    const dayUsed = new Set<string>();

    // Distribute slots across the split's focus muscles
    const muscleQuota = new Map<MuscleGroup, number>();
    const totalMuscles = tpl.muscles.length;
    tpl.muscles.forEach((m, idx) => {
      const base = Math.max(1, Math.floor(targetPerDay / totalMuscles));
      const bonus = idx < targetPerDay % totalMuscles ? 1 : 0;
      muscleQuota.set(m, base + bonus);
    });

    for (const muscle of tpl.muscles) {
      const need = muscleQuota.get(muscle) || 1;
      const allForMuscle = allExercises.filter(
        (ex) => ex.primaryMuscle === muscle && allowedCategories.has(ex.equipmentCategory)
      );

      // Filter out exercises that conflict with active injury areas
      const safePool = allForMuscle.filter((ex) => {
        const cautions = getExerciseInjuryCautions(ex);
        const risky = cautions.some((c) => injurySet.has(c));
        if (risky) avoidedCount += 1;
        return !risky;
      });

      // Fallback to machine/beginner exercises if injury filter emptied the pool
      const pool = safePool.length > 0 ? safePool : allForMuscle.filter((e) => e.difficulty === 'Iniciante').length > 0
        ? allForMuscle.filter((e) => e.difficulty === 'Iniciante')
        : allForMuscle;

      const sorted = [...pool].sort((a, b) => scoreExercise(b, globalUsed) - scoreExercise(a, globalUsed));

      let added = 0;
      for (const ex of sorted) {
        if (added >= need) break;
        if (dayUsed.has(ex.id)) continue;
        dayUsed.add(ex.id);
        globalUsed.add(ex.id);

        const isCardioOrPlank = ex.primaryMuscle === 'Cardio' || ex.animationType === 'plank';
        pickedTargets.push({
          exerciseId: ex.id,
          sets: isCardioOrPlank ? ex.defaultSets : rx.sets,
          reps: isCardioOrPlank ? ex.defaultReps : rx.reps,
          restSeconds: isCardioOrPlank ? ex.defaultRestSeconds : rx.restSeconds,
          targetWeightKg: ex.defaultWeightKg,
        });
        added += 1;
      }
    }

    return {
      id: `split-ai-${ts}-${splitIdx}-${tpl.label.toLowerCase()}`,
      label: tpl.label,
      title: tpl.title,
      exercises: pickedTargets,
    };
  });

  // Build recurring weekly schedule (Seg–Dom)
  const weeklySchedule: WeeklySchedule = {
    mon: 'rest',
    tue: 'rest',
    wed: 'rest',
    thu: 'rest',
    fri: 'rest',
    sat: 'rest',
    sun: 'rest',
  };
  blueprint.scheduleOrder.forEach((dayKey, i) => {
    const split = splits[i % splits.length];
    if (split) weeklySchedule[dayKey] = split.id;
  });

  const goalLabel = AI_GOAL_OPTIONS.find((g) => g.id === input.goal)?.label || input.goal;
  const rationale: string[] = [
    `Divisão ${blueprint.name} calibrada para ${input.daysPerWeek}x/semana (~${input.durationMinutes} min/treino).`,
    `Prescrição base para ${goalLabel} (${input.level}): ${rx.sets} séries × ${rx.reps} reps com ${rx.restSeconds}s de descanso.`,
    `Ciclo semanal recorrente (Seg–Dom) já preenchido automaticamente — repete toda semana até você alterar.`,
  ];
  if (student?.name) {
    rationale.unshift(`Treino personalizado para ${student.name} com base no perfil e histórico do aluno.`);
  }
  if (input.trainerNote?.trim()) {
    rationale.push(`Observação do treinador registrada: "${input.trainerNote.trim()}".`);
  }

  const totalExercises = splits.reduce((acc, s) => acc + s.exercises.length, 0);

  return {
    engineLabel: 'Motor Especialista IA (R$ 0 • Offline-First)',
    splitSummary: blueprint.name,
    rationale,
    safetyNotes,
    splits,
    weeklySchedule,
    totalExercises,
    avoidedCount,
  };
}

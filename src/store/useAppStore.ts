import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  AnamnesisRecord,
  AppThemeConfig,
  AuditLogEntry,
  AuthSession,
  BillingCycle,
  BodyAssessment,
  CheckInRecord,
  CustomAnatomyModels,
  DocumentTemplatesConfig,
  Exercise,
  GymClassSession,
  GymQuotaInfo,
  GymTenant,
  InjuryRecord,
  LoggedSet,
  MembershipPlan,
  MembershipStatus,
  MuscleGroup,
  OwnerAccount,
  PaymentMethod,
  PixConfig,
  SaaSBillingCharge,
  SaaSConfig,
  Student,
  StudentMembership,
  StudentWorkoutSplit,
  TrainerAccount,
  UserProfile,
  WeeklySchedule,
  WorkoutExerciseTarget,
  WorkoutPlan,
  WorkoutSession,
} from '../types';
import { INITIAL_EXERCISES } from '../data/exercises';
import { INITIAL_PLANS, INITIAL_SESSIONS } from '../data/plans';
import { NATIONAL_GYM_PRESETS, NationalPresetLetter } from '../data/nationalPresets';
import { parseSharedStudentFromUrl } from '../utils/shareWorkout';
import {
  DEFAULT_MEMBERSHIP_PLANS,
  computeMembershipStatus,
  createInitialMembership,
  generateEnrollmentCode,
  generateNextCycleCharge,
  getPlanById,
  reconcileMembershipCycles,
} from '../utils/billing';
import { hashPasswordSync, verifyPasswordSync } from '../utils/security';
import { DEFAULT_DOCUMENT_TEMPLATES } from '../utils/documentTemplates';
import { findBySameCPF } from '../utils/cpf';
import {
  getActiveGymId,
  getGymSettingsRowId,
  isCloudEnabled,
  supabase,
} from '../lib/supabase';

const ACTIVE_GYM_ID = getActiveGymId();
const STORAGE_KEY =
  ACTIVE_GYM_ID === 'gym-default'
    ? 'crosstraining_coach_v5_auth'
    : `crosstraining_coach_v5_auth_${ACTIVE_GYM_ID}`;

export type CloudStatus = 'local' | 'connecting' | 'synced' | 'error';

declare const __APP_BUILD_VERSION__: string;

export interface PendingUpdateSummary {
  count: number;
  reasons: string[];
  hasNewAppVersion: boolean;
}

const daysAgoISO = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  return date.toISOString();
};

const DEFAULT_TRAINERS: TrainerAccount[] = [
  {
    id: 'trainer-1',
    name: 'Treinador Fernando',
    username: 'fernando',
    password: '123456',
    specialty: 'Hipertrofia & Biomecânica',
    cref: 'CREF 000001-G/SP',
  },
  {
    id: 'trainer-2',
    name: 'Treinadora Carla',
    username: 'carla',
    password: '123456',
    specialty: 'Glúteos, Definição & Mobilidade',
    cref: 'CREF 000002-G/SP',
  },
];

const INITIAL_STUDENTS: Student[] = [
  {
    id: 'student-1',
    name: 'Lucas Silva',
    username: 'lucas',
    password: '1234',
    trainerId: 'trainer-1',
    gender: 'male',
    goal: 'Hipertrofia',
    level: 'Intermediário',
    notes: 'Foco em peitoral superior e costas. Sem restrições articulares.',
    bodyWeightKg: 78.4,
    weightHistory: [
      { dateISO: daysAgoISO(28), weightKg: 76.5 },
      { dateISO: daysAgoISO(21), weightKg: 77.0 },
      { dateISO: daysAgoISO(14), weightKg: 77.4 },
      { dateISO: daysAgoISO(7), weightKg: 77.9 },
      { dateISO: daysAgoISO(1), weightKg: 78.4 },
    ],
    injuries: [],
    customWorkoutTitle: 'Treino Personalizado — Superiores',
    enabledExercises: [
      { exerciseId: 'supino-reto-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 54 },
      { exerciseId: 'supino-inclinado-halteres', sets: 3, reps: 10, restSeconds: 90, targetWeightKg: 20 },
      { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 40 },
      { exerciseId: 'puxada-alta-frente', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 45 },
      { exerciseId: 'triceps-pulley-corda', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 25 },
    ],
    activeSplitId: 'split-lucas-a',
    workoutSplits: [
      {
        id: 'split-lucas-a',
        label: 'A',
        title: 'Peito, Ombros & Tríceps',
        exercises: [
          { exerciseId: 'supino-reto-barra', sets: 4, reps: 10, restSeconds: 90, targetWeightKg: 54 },
          { exerciseId: 'supino-inclinado-halteres', sets: 3, reps: 10, restSeconds: 90, targetWeightKg: 20 },
          { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 40 },
          { exerciseId: 'desenvolvimento-halteres', sets: 3, reps: 10, restSeconds: 75, targetWeightKg: 16 },
          { exerciseId: 'triceps-pulley-corda', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 25 },
        ],
      },
      {
        id: 'split-lucas-b',
        label: 'B',
        title: 'Costas & Bíceps',
        exercises: [
          { exerciseId: 'puxada-alta-frente', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 45 },
          { exerciseId: 'remada-baixa-triangulo', sets: 4, reps: 10, restSeconds: 75, targetWeightKg: 40 },
          { exerciseId: 'rosca-direta-barra', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 24 },
          { exerciseId: 'rosca-martelo-halteres', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 12 },
        ],
      },
      {
        id: 'split-lucas-c',
        label: 'C',
        title: 'Pernas & Panturrilhas',
        exercises: [
          { exerciseId: 'agachamento-livre-barra', sets: 4, reps: 8, restSeconds: 120, targetWeightKg: 70 },
          { exerciseId: 'leg-press-45', sets: 4, reps: 12, restSeconds: 90, targetWeightKg: 160 },
          { exerciseId: 'cadeira-extensora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 45 },
          { exerciseId: 'panturrilha-em-pe-maquina', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 50 },
        ],
      },
    ],
    assessments: [
      {
        id: 'assess-lucas-2',
        dateISO: daysAgoISO(3),
        weightKg: 78.4,
        heightCm: 178,
        bmi: 24.7,
        bodyFatPct: 14.8,
        measurements: {
          chestCm: 103.5,
          waistCm: 81.0,
          abdomenCm: 84.0,
          leftArmCm: 37.5,
          rightArmCm: 37.8,
          leftThighCm: 58.0,
          rightThighCm: 58.2,
          calfCm: 38.5,
        },
        notes: 'Ótimo ganho de massa magra no peitoral e braços, mantendo cintura baixa.',
      },
      {
        id: 'assess-lucas-1',
        dateISO: daysAgoISO(33),
        weightKg: 76.5,
        heightCm: 178,
        bmi: 24.1,
        bodyFatPct: 16.2,
        measurements: {
          chestCm: 100.8,
          waistCm: 83.2,
          abdomenCm: 86.5,
          leftArmCm: 36.2,
          rightArmCm: 36.4,
          leftThighCm: 56.5,
          rightThighCm: 56.8,
          calfCm: 38.0,
        },
        notes: 'Avaliação inicial de entrada na periodização de hipertrofia.',
      },
    ],
    checkIns: [
      { id: 'chk-1', dateISO: daysAgoISO(1), method: 'app' },
      { id: 'chk-2', dateISO: daysAgoISO(3), method: 'app' },
    ],
    membership: createInitialMembership({
      studentId: 'student-1',
      plan: getPlanById(DEFAULT_MEMBERSHIP_PLANS, 'trimestral'),
      startDateISO: daysAgoISO(12),
      paymentMethod: 'PIX',
      autoRenew: true,
      paidImmediately: true,
      enrollmentCode: 'MAT-2026-001',
    }),
  },
  {
    id: 'student-2',
    name: 'Mariana Costa',
    username: 'mariana',
    password: '1234',
    trainerId: 'trainer-2',
    gender: 'female',
    goal: 'Definição',
    level: 'Intermediário',
    notes: 'Ênfase em glúteos e posteriores. Evitar impacto excessivo no joelho esquerdo.',
    bodyWeightKg: 61.8,
    weightHistory: [
      { dateISO: daysAgoISO(28), weightKg: 63.4 },
      { dateISO: daysAgoISO(21), weightKg: 62.9 },
      { dateISO: daysAgoISO(14), weightKg: 62.5 },
      { dateISO: daysAgoISO(7), weightKg: 62.1 },
      { dateISO: daysAgoISO(1), weightKg: 61.8 },
    ],
    injuries: [
      {
        id: 'inj-1',
        muscle: 'Pernas',
        note: 'Sensibilidade leve no joelho esquerdo em impactos',
        dateISO: daysAgoISO(5),
        active: true,
      },
    ],
    customWorkoutTitle: 'Treino Personalizado — Glúteos & Pernas',
    enabledExercises: [
      { exerciseId: 'elevacao-pelvica-barra', sets: 4, reps: 12, restSeconds: 75, targetWeightKg: 70 },
      { exerciseId: 'leg-press-45', sets: 4, reps: 12, restSeconds: 90, targetWeightKg: 110 },
      { exerciseId: 'mesa-flexora', sets: 4, reps: 12, restSeconds: 60, targetWeightKg: 30 },
      { exerciseId: 'gluteo-coice-polia', sets: 3, reps: 15, restSeconds: 60, targetWeightKg: 15 },
      { exerciseId: 'cadeira-abdutora', sets: 4, reps: 15, restSeconds: 45, targetWeightKg: 50 },
    ],
    membership: createInitialMembership({
      studentId: 'student-2',
      plan: getPlanById(DEFAULT_MEMBERSHIP_PLANS, 'mensal'),
      startDateISO: daysAgoISO(8),
      paymentMethod: 'Cartão de Crédito',
      autoRenew: true,
      paidImmediately: true,
      enrollmentCode: 'MAT-2026-002',
    }),
  },
  {
    id: 'student-3',
    name: 'Roberto Lima',
    username: 'roberto',
    password: '1234',
    trainerId: 'trainer-1',
    gender: 'male',
    goal: 'Condicionamento',
    level: 'Iniciante',
    notes: 'Primeira semana na academia. Priorizar máquinas guiadas para aprender postura.',
    bodyWeightKg: 89.0,
    weightHistory: [
      { dateISO: daysAgoISO(14), weightKg: 90.4 },
      { dateISO: daysAgoISO(7), weightKg: 89.6 },
      { dateISO: daysAgoISO(1), weightKg: 89.0 },
    ],
    injuries: [],
    customWorkoutTitle: 'Adaptação Guiada em Máquinas',
    enabledExercises: [
      { exerciseId: 'peck-deck-voador', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 25 },
      { exerciseId: 'remada-baixa-triangulo', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 30 },
      { exerciseId: 'cadeira-extensora', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 30 },
      { exerciseId: 'rosca-scott-maquina', sets: 3, reps: 12, restSeconds: 60, targetWeightKg: 15 },
      { exerciseId: 'bike-ergometrica-hiit', sets: 1, reps: 15, restSeconds: 60, targetWeightKg: 0 },
    ],
    membership: createInitialMembership({
      studentId: 'student-3',
      plan: getPlanById(DEFAULT_MEMBERSHIP_PLANS, 'semestral'),
      startDateISO: daysAgoISO(2),
      paymentMethod: 'PIX',
      autoRenew: true,
      paidImmediately: false,
      enrollmentCode: 'MAT-2026-003',
    }),
  },
];

const DEFAULT_THEME: AppThemeConfig = {
  appName: 'CrossTraining Coach',
  appLogoUrl: undefined,
  accentColor: '#FF6B00',      // 10% Cor de Impacto (Energia & CTAs)
  backgroundColor: '#050507',  // 60% Cor Principal (Obsidiana Profundo)
  surfaceColor: '#111115',     // 30% Cor Secundária (Carbono Estrutural)
  fontFamily: 'Inter',
  layoutDensity: 'normal',
  cardRadius: 'rounded',
  customAnatomy: {},
};

const DEFAULT_PROFILE: UserProfile = {
  name: 'Gestor CrossTraining',
  gymName: 'CrossTraining Academia',
  goal: 'Hipertrofia',
  bodyWeightKg: 78,
  weeklyGoalDays: 5,
};

const DEFAULT_PIX_CONFIG: PixConfig = {
  pixKey: 'financeiro@crosstraining.com.br',
  merchantName: 'CROSSTRAINING ACADEMIA',
  merchantCity: 'SAO PAULO',
};

const DEFAULT_SAAS_CONFIG: SaaSConfig = {
  multiGymEnabled: false, // Stand-by mode (single gym active by default)
  activeGymId: 'default',
  devPixConfig: {
    pixKey: '',
    merchantName: 'CROSSTRAINING SAAS',
    merchantCity: 'SAO PAULO',
  },
  gyms: [
    {
      id: 'default',
      name: 'CrossTraining Academia (Principal)',
      city: 'São Paulo',
      ownerUsername: 'gestor',
      planTier: 'white_label',
      monthlyPriceBRL: 249.9,
      maxStudents: 400,
      maxTrainers: 20,
      billingDay: 10,
      status: 'ativa',
      charges: [],
      createdAtISO: new Date().toISOString(),
    },
  ],
};

const DEFAULT_GYM_CLASSES: GymClassSession[] = [
  {
    id: 'cls-wod-07',
    title: 'WOD CrossTraining Manhã',
    modality: 'WOD',
    dayLabel: 'Seg / Qua / Sex',
    time: '07:00',
    trainerName: 'Sandro Rocha',
    capacity: 14,
    enrolledStudentIds: [],
    wodDescription: 'AMRAP 20 min: 10 Burpees • 15 Kettlebell Swings • 20 Air Squats • 200m Corrida',
  },
  {
    id: 'cls-hiit-18',
    title: 'HIIT & Condicionamento',
    modality: 'HIIT',
    dayLabel: 'Ter / Qui',
    time: '18:30',
    trainerName: 'Treinador Fernando',
    capacity: 16,
    enrolledStudentIds: [],
    wodDescription: 'EMOM 16 min: Bike Sprint 40s / Prancha Isométrica 40s / Salto na Caixa 40s',
  },
  {
    id: 'cls-func-19',
    title: 'CrossTraining Força & Core',
    modality: 'CrossTraining',
    dayLabel: 'Seg a Sex',
    time: '19:30',
    trainerName: 'Sandro Rocha',
    capacity: 12,
    enrolledStudentIds: [],
    wodDescription: '5 rounds: 8 Levantamentos Terra • 12 Flexões • 15 Abdominais Infra',
  },
];

function trainerToRow(t: TrainerAccount) {
  return {
    id: t.id,
    gym_id: getActiveGymId(),
    name: t.name,
    username: t.username.toLowerCase(),
    password: t.password,
    must_change_password: Boolean(t.mustChangePassword),
    specialty: t.specialty,
    cref: t.cref || null,
    cpf: t.cpf || null,
    birth_date: t.birthDate || null,
    address: t.address || null,
    avatar_url: t.avatarUrl || null,
    updated_at: new Date().toISOString(),
  };
}

function rowToTrainer(row: Record<string, unknown>): TrainerAccount {
  return {
    id: String(row.id),
    name: String(row.name || 'Treinador'),
    username: String(row.username || row.id),
    password: String(row.password || '123456'),
    mustChangePassword: Boolean(row.must_change_password),
    specialty: String(row.specialty || 'Personal Trainer'),
    cref: row.cref ? String(row.cref) : undefined,
    cpf: row.cpf ? String(row.cpf) : undefined,
    birthDate: row.birth_date ? String(row.birth_date) : undefined,
    address: row.address ? String(row.address) : undefined,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
  };
}

function studentToRow(s: Student) {
  return {
    id: s.id,
    gym_id: getActiveGymId(),
    name: s.name,
    username: s.username.toLowerCase(),
    password: s.password,
    must_change_password: Boolean(s.mustChangePassword),
    trainer_id: s.trainerId,
    gender: s.gender,
    cpf: s.cpf || null,
    birth_date: s.birthDate || null,
    address: s.address || null,
    avatar_url: s.avatarUrl || null,
    goal: s.goal,
    level: s.level,
    notes: s.notes,
    body_weight_kg: s.bodyWeightKg,
    custom_workout_title: s.customWorkoutTitle,
    enabled_exercises: s.enabledExercises,
    weight_history: s.weightHistory,
    injuries: s.injuries,
    membership: s.membership || null,
    assessments: s.assessments || [],
    workout_splits: s.workoutSplits || [],
    weekly_schedule: s.weeklySchedule || {},
    check_ins: s.checkIns || [],
    anamnesis: s.anamnesis || null,
    video_permissions: s.videoPermissions || null,
    workout_updated_at: s.workoutUpdatedAtISO || null,
    updated_at: new Date().toISOString(),
  };
}

function rowToStudent(row: Record<string, unknown>): Student {
  const defaultMap = new Map(INITIAL_STUDENTS.map((s) => [s.id, s]));
  const def = defaultMap.get(String(row.id));
  const rawMembership = (row.membership as StudentMembership | null | undefined) || def?.membership;
  const rawSplits =
    Array.isArray(row.workout_splits) && row.workout_splits.length > 0
      ? (row.workout_splits as StudentWorkoutSplit[])
      : def?.workoutSplits;
  const rawAssessments =
    Array.isArray(row.assessments) && row.assessments.length > 0
      ? (row.assessments as BodyAssessment[])
      : def?.assessments || [];
  const rawCheckIns =
    Array.isArray(row.check_ins) && row.check_ins.length > 0
      ? (row.check_ins as CheckInRecord[])
      : def?.checkIns || [];
  return {
    id: String(row.id),
    name: String(row.name || 'Aluno'),
    username: String(row.username || def?.username || String(row.id)),
    password: String(row.password || def?.password || '1234'),
    mustChangePassword: Boolean(row.must_change_password),
    trainerId: String(row.trainer_id || def?.trainerId || 'trainer-1'),
    gender: row.gender === 'female' ? 'female' : 'male',
    cpf: row.cpf ? String(row.cpf) : undefined,
    birthDate: row.birth_date ? String(row.birth_date) : undefined,
    address: row.address ? String(row.address) : undefined,
    avatarUrl: row.avatar_url ? String(row.avatar_url) : undefined,
    goal: (row.goal as Student['goal']) || 'Hipertrofia',
    level: (row.level as Student['level']) || 'Iniciante',
    notes: String(row.notes || ''),
    bodyWeightKg: Number(row.body_weight_kg ?? 72),
    customWorkoutTitle: String(row.custom_workout_title || 'Treino Personalizado'),
    enabledExercises: Array.isArray(row.enabled_exercises)
      ? (row.enabled_exercises as WorkoutExerciseTarget[])
      : [],
    weightHistory: Array.isArray(row.weight_history)
      ? (row.weight_history as Student['weightHistory'])
      : [],
    injuries: Array.isArray(row.injuries) ? (row.injuries as InjuryRecord[]) : [],
    workoutSplits: rawSplits,
    activeSplitId: rawSplits?.[0]?.id,
    weeklySchedule:
      row.weekly_schedule && typeof row.weekly_schedule === 'object'
        ? (row.weekly_schedule as WeeklySchedule)
        : undefined,
    assessments: rawAssessments,
    checkIns: rawCheckIns,
    anamnesis: (row.anamnesis as AnamnesisRecord | null | undefined) || undefined,
    videoPermissions: (row.video_permissions as Student['videoPermissions'] | null | undefined) || undefined,
    workoutUpdatedAtISO: row.workout_updated_at ? String(row.workout_updated_at) : undefined,
    membership: rawMembership
      ? reconcileMembershipCycles(String(row.id), rawMembership, DEFAULT_MEMBERSHIP_PLANS)
      : undefined,
  };
}

function sessionToRow(s: WorkoutSession) {
  return {
    id: s.id,
    gym_id: getActiveGymId(),
    student_id: s.studentId,
    date_iso: s.dateISO,
    plan_name: s.planName,
    day_title: s.dayTitle,
    duration_seconds: s.durationSeconds,
    total_volume_kg: s.totalVolumeKg,
    exercises: s.exercises,
    rpe: s.rpe ?? null,
    feeling: s.feeling ?? null,
    feedback_note: s.feedbackNote ?? null,
  };
}

function rowToSession(row: Record<string, unknown>): WorkoutSession {
  return {
    id: String(row.id),
    studentId: String(row.student_id),
    dateISO: String(row.date_iso || new Date().toISOString()),
    planName: String(row.plan_name || 'Treino'),
    dayTitle: String(row.day_title || 'Treino'),
    durationSeconds: Number(row.duration_seconds ?? 0),
    totalVolumeKg: Number(row.total_volume_kg ?? 0),
    exercises: Array.isArray(row.exercises) ? (row.exercises as WorkoutSession['exercises']) : [],
    rpe: row.rpe != null ? Number(row.rpe) : undefined,
    feeling: (row.feeling as WorkoutSession['feeling']) || undefined,
    feedbackNote: row.feedback_note ? String(row.feedback_note) : undefined,
  };
}

interface PersistedState {
  authSession: AuthSession | null;
  ownerUsername: string;
  ownerPassword: string;
  devUsername: string;
  devPassword: string;
  trainers: TrainerAccount[];
  activeTrainerId: string;
  students: Student[];
  activeStudentId: string;
  theme: AppThemeConfig;
  exercises: Exercise[];
  plans: WorkoutPlan[];
  activePlanId: string;
  favorites: string[];
  recentExerciseIds: string[];
  sessions: WorkoutSession[];
  profile: UserProfile;
  exerciseGoals: Record<string, number>;
  membershipPlans: MembershipPlan[];
  pixConfig: PixConfig;
  gymClasses: GymClassSession[];
  saasConfig: SaaSConfig;
}

function loadInitialState(): { state: PersistedState; importedBanner: string | null } {
  let base: PersistedState = {
    authSession: null, // Requires login!
    ownerUsername: 'gestor',
    ownerPassword: '123456',
    devUsername: 'dev',
    devPassword: 'dev2026',
    trainers: DEFAULT_TRAINERS,
    activeTrainerId: DEFAULT_TRAINERS[0].id,
    students: INITIAL_STUDENTS,
    activeStudentId: INITIAL_STUDENTS[0].id,
    theme: DEFAULT_THEME,
    exercises: INITIAL_EXERCISES,
    plans: INITIAL_PLANS,
    activePlanId: INITIAL_PLANS[0].id,
    favorites: ['supino-reto-barra', 'puxada-alta-frente', 'leg-press-45'],
    recentExerciseIds: ['supino-reto-barra', 'leg-press-45', 'puxada-alta-frente'],
    sessions: INITIAL_SESSIONS,
    profile: DEFAULT_PROFILE,
    exerciseGoals: {
      'supino-reto-barra': 80,
      'agachamento-livre-barra': 100,
      'leg-press-45': 220,
    },
    membershipPlans: DEFAULT_MEMBERSHIP_PLANS,
    pixConfig: DEFAULT_PIX_CONFIG,
    gymClasses: DEFAULT_GYM_CLASSES,
    saasConfig: DEFAULT_SAAS_CONFIG,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const defaultMap = new Map(INITIAL_STUDENTS.map((st) => [st.id, st]));
      const loadedMembershipPlans = parsed.membershipPlans?.length
        ? parsed.membershipPlans
        : DEFAULT_MEMBERSHIP_PLANS;
      const students = (parsed.students?.length ? parsed.students : INITIAL_STUDENTS).map(
        (s) => {
          const existingMembership = s.membership || defaultMap.get(s.id)?.membership;
          return {
            ...s,
            username: s.username || defaultMap.get(s.id)?.username || s.id,
            password: s.password || defaultMap.get(s.id)?.password || '1234',
            trainerId: s.trainerId || defaultMap.get(s.id)?.trainerId || 'trainer-1',
            gender: s.gender || defaultMap.get(s.id)?.gender || 'male',
            weightHistory: s.weightHistory?.length
              ? s.weightHistory
              : [{ dateISO: new Date().toISOString(), weightKg: s.bodyWeightKg }],
            injuries: s.injuries || [],
            membership: existingMembership
              ? reconcileMembershipCycles(s.id, existingMembership, loadedMembershipPlans)
              : undefined,
          };
        }
      );
      base = {
        ...base,
        ...parsed,
        membershipPlans: loadedMembershipPlans,
        pixConfig: parsed.pixConfig || DEFAULT_PIX_CONFIG,
        gymClasses:
          Array.isArray(parsed.gymClasses) && parsed.gymClasses.length > 0
            ? parsed.gymClasses
            : DEFAULT_GYM_CLASSES,
        saasConfig:
          parsed.saasConfig && Array.isArray(parsed.saasConfig.gyms) && parsed.saasConfig.gyms.length > 0
            ? parsed.saasConfig
            : DEFAULT_SAAS_CONFIG,
        ownerUsername: parsed.ownerUsername || 'gestor',
        ownerPassword: parsed.ownerPassword || '123456',
        devUsername: parsed.devUsername || 'dev',
        devPassword: parsed.devPassword || 'dev2026',
        trainers: parsed.trainers?.length ? parsed.trainers : DEFAULT_TRAINERS,
        activeTrainerId:
          parsed.activeTrainerId || (parsed.trainers?.[0]?.id ?? DEFAULT_TRAINERS[0].id),
        theme: {
          ...DEFAULT_THEME,
          ...(parsed.theme || {}),
          customAnatomy: { ...(parsed.theme?.customAnatomy || {}) },
        },
        students,
        activeStudentId: parsed.activeStudentId || students[0].id,
        exercises: (() => {
          if (!parsed.exercises?.length) return INITIAL_EXERCISES;
          const byId = new Map(parsed.exercises.map((e: Exercise) => [e.id, e]));
          const mergedBuiltIn = INITIAL_EXERCISES.map((ex) => {
            const saved = byId.get(ex.id);
            return saved
              ? {
                  ...ex,
                  customMediaUrl: saved.customMediaUrl,
                  customMediaType: saved.customMediaType,
                  youtubeUrl: saved.youtubeUrl,
                }
              : ex;
          });
          const builtInIds = new Set(INITIAL_EXERCISES.map((e) => e.id));
          const customOnly = parsed.exercises.filter((e: Exercise) => !builtInIds.has(e.id));
          return [...mergedBuiltIn, ...customOnly];
        })(),
        plans: parsed.plans?.length ? parsed.plans : INITIAL_PLANS,
        recentExerciseIds: parsed.recentExerciseIds || base.recentExerciseIds,
      };
    }
  } catch {
    // ignore storage errors
  }

  // If student opened their personal QR Code / WhatsApp link (?aluno=...), auto-sign-in LOCKED as that student!
  const shared = parseSharedStudentFromUrl();
  let importedBanner: string | null = null;
  if (shared) {
    const existingIdx = base.students.findIndex(
      (s) =>
        (shared.studentId && s.id === shared.studentId) ||
        s.name.toLowerCase() === shared.studentData.name.toLowerCase()
    );
    let targetId: string;
    if (existingIdx >= 0) {
      targetId = base.students[existingIdx].id;
      base.students = base.students.map((s, idx) =>
        idx === existingIdx ? { ...s, ...shared.studentData } : s
      );
    } else {
      targetId = shared.studentId || `shared-${Date.now()}`;
      const newStudent: Student = {
        id: targetId,
        ...shared.studentData,
        weightHistory: [
          { dateISO: new Date().toISOString(), weightKg: shared.studentData.bodyWeightKg },
        ],
        injuries: [],
      };
      base.students = [newStudent, ...base.students];
    }
    base.activeStudentId = targetId;
    base.authSession = {
      role: 'student',
      userId: targetId,
      displayName: shared.studentData.name,
    };
    base.profile = { ...base.profile, gymName: shared.gym };
    importedBanner = `Bem-vindo(a), ${shared.studentData.name}! Treino atualizado por ${shared.trainer}.`;
    window.history.replaceState({}, '', window.location.pathname);
  }

  return { state: base, importedBanner };
}

export function calculate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function useAppStore() {
  const [init] = useState(loadInitialState);
  const [state, setState] = useState<PersistedState>(init.state);
  const [importBanner, setImportBanner] = useState<string | null>(init.importedBanner);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>(
    isCloudEnabled ? 'connecting' : 'local'
  );

  // Debounce & echo-suppression refs so rapid edits (typing titles / toggling multiple exercises)
  // never get overwritten by stale Supabase Realtime echoes from earlier upserts.
  const pendingStudentTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const pendingTrainerTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const pendingSettingsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastLocalWriteRef = useRef<Record<string, number>>({});

  const syncAppSettingsToCloud = useCallback(
    (payload: {
      theme: AppThemeConfig;
      profile: UserProfile;
      membershipPlans: MembershipPlan[];
      pixConfig: PixConfig;
      gymClasses?: GymClassSession[];
      saasConfig?: SaaSConfig;
    }) => {
      if (!supabase) return;
      const sb = supabase;
      lastLocalWriteRef.current['app_settings'] = Date.now();
      if (pendingSettingsTimerRef.current) {
        clearTimeout(pendingSettingsTimerRef.current);
      }
      pendingSettingsTimerRef.current = setTimeout(() => {
        pendingSettingsTimerRef.current = null;
        lastLocalWriteRef.current['app_settings'] = Date.now();
        sb.from('app_settings')
          .upsert({
            id: getGymSettingsRowId(),
            gym_id: getActiveGymId(),
            theme: payload.theme,
            profile: payload.profile,
            membership_plans: payload.membershipPlans,
            pix_config: payload.pixConfig,
            ...(payload.gymClasses ? { gym_classes: payload.gymClasses } : {}),
            ...(payload.saasConfig ? { saas_config: payload.saasConfig } : {}),
            updated_at: new Date().toISOString(),
          })
          .then(({ error }) => {
            if (error) setCloudStatus('error');
            else setCloudStatus('synced');
          });
      }, 350);
    },
    []
  );

  // Software Version Stand-by Detector (checks /version.json without interrupting active work)
  const [pendingUpdate, setPendingUpdate] = useState<PendingUpdateSummary>({
    count: 0,
    reasons: [],
    hasNewAppVersion: false,
  });

  const applyPendingUpdates = useCallback(() => {
    setPendingUpdate({ count: 0, reasons: [], hasNewAppVersion: false });
    window.location.reload();
  }, []);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    ) {
      return;
    }
    const currentVersion =
      typeof __APP_BUILD_VERSION__ !== 'undefined' ? __APP_BUILD_VERSION__ : null;
    if (!currentVersion) return;

    const checkAppVersion = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch(`/version.json?_=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (data?.version && data.version !== currentVersion) {
          setPendingUpdate({
            count: 1,
            reasons: ['Nova versão do aplicativo disponível em stand-by'],
            hasNewAppVersion: true,
          });
        }
      } catch {
        // ignore offline check failures
      }
    };

    const timer = window.setInterval(checkAppVersion, 60000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') checkAppVersion();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Persist locally on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply live theme CSS variables + browser theme-color & document title
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-accent', state.theme.accentColor || '#FF6B00');
    root.style.setProperty('--brand-bg', state.theme.backgroundColor || '#000000');
    root.style.setProperty('--brand-surface', state.theme.surfaceColor || '#0A0A0A');
    root.style.setProperty(
      '--font-sans',
      `'${state.theme.fontFamily || 'Inter'}', -apple-system, BlinkMacSystemFont, sans-serif`
    );
    if (state.theme.appName) {
      document.title = `${state.theme.appName} — Treinador Móvel`;
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme.backgroundColor || '#000000');
    }
  }, [state.theme]);

  const syncStudentToCloud = useCallback((student: Student) => {
    if (!supabase) return;
    const sb = supabase;
    lastLocalWriteRef.current[student.id] = Date.now();
    if (pendingStudentTimersRef.current[student.id]) {
      clearTimeout(pendingStudentTimersRef.current[student.id]);
    }
    pendingStudentTimersRef.current[student.id] = setTimeout(() => {
      delete pendingStudentTimersRef.current[student.id];
      lastLocalWriteRef.current[student.id] = Date.now();
      sb.from('students')
        .upsert(studentToRow(student))
        .then(({ error }) => {
          if (error) setCloudStatus('error');
          else setCloudStatus('synced');
        });
    }, 350);
  }, []);

  const syncTrainerToCloud = useCallback((trainer: TrainerAccount) => {
    if (!supabase) return;
    const sb = supabase;
    lastLocalWriteRef.current[trainer.id] = Date.now();
    if (pendingTrainerTimersRef.current[trainer.id]) {
      clearTimeout(pendingTrainerTimersRef.current[trainer.id]);
    }
    pendingTrainerTimersRef.current[trainer.id] = setTimeout(() => {
      delete pendingTrainerTimersRef.current[trainer.id];
      lastLocalWriteRef.current[trainer.id] = Date.now();
      sb.from('trainers')
        .upsert(trainerToRow(trainer))
        .then(({ error }) => {
          if (error) setCloudStatus('error');
          else setCloudStatus('synced');
        });
    }, 350);
  }, []);

  // Supabase Initial Load + Realtime Sync (Students, Trainers, Sessions, Media)
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    let cancelled = false;

    async function hydrateFromCloud() {
      try {
        setCloudStatus('connecting');
        const [studentsRes, trainersRes, sessionsRes, overridesRes, settingsRes] = await Promise.all([
          sb.from('students').select('*').order('updated_at', { ascending: false }),
          sb.from('trainers').select('*').order('updated_at', { ascending: false }),
          sb.from('workout_sessions').select('*').order('date_iso', { ascending: false }),
          sb.from('exercise_overrides').select('*'),
          sb.from('app_settings').select('*').eq('id', getGymSettingsRowId()).maybeSingle(),
        ]);

        if (cancelled) return;
        if (studentsRes.error) {
          setCloudStatus('error');
          return;
        }

        let cloudTrainers = (trainersRes.data || []).map((r) =>
          rowToTrainer(r as Record<string, unknown>)
        );
        if (!trainersRes.error && cloudTrainers.length === 0) {
          await sb.from('trainers').upsert(DEFAULT_TRAINERS.map(trainerToRow));
          cloudTrainers = DEFAULT_TRAINERS;
        }

        let cloudStudents = (studentsRes.data || []).map((r) =>
          rowToStudent(r as Record<string, unknown>)
        );
        if (cloudStudents.length === 0) {
          await sb.from('students').upsert(INITIAL_STUDENTS.map(studentToRow));
          await sb.from('workout_sessions').upsert(INITIAL_SESSIONS.map(sessionToRow));
          cloudStudents = INITIAL_STUDENTS;
        }

        const cloudSessions = (sessionsRes.data || []).map((r) =>
          rowToSession(r as Record<string, unknown>)
        );

        const overrides = (overridesRes.data || []) as {
          id: string;
          is_custom: boolean;
          payload: Exercise | null;
          custom_media_url: string | null;
          custom_media_type: 'image' | 'video' | null;
        }[];

        setState((prev) => {
          const overrideMap = new Map(overrides.map((o) => [o.id, o]));
          const mergedBuiltIn = INITIAL_EXERCISES.map((ex) => {
            const ov = overrideMap.get(ex.id);
            if (!ov) return ex;
            const payloadYoutube = (ov.payload as Partial<Exercise> | null)?.youtubeUrl;
            return {
              ...ex,
              customMediaUrl: ov.custom_media_url || ex.customMediaUrl,
              customMediaType: ov.custom_media_type || ex.customMediaType,
              youtubeUrl: payloadYoutube || ex.youtubeUrl,
            };
          });
          const customFromCloud = overrides
            .filter((o) => o.is_custom && o.payload)
            .map((o) => ({
              ...(o.payload as Exercise),
              customMediaUrl: o.custom_media_url || o.payload?.customMediaUrl,
              customMediaType: o.custom_media_type || o.payload?.customMediaType,
            }));

          const activeStillExists = cloudStudents.some((s) => s.id === prev.activeStudentId);
          const cloudSettings = settingsRes?.data as {
            theme?: Partial<AppThemeConfig>;
            profile?: Partial<UserProfile>;
            membership_plans?: MembershipPlan[];
            pix_config?: Partial<PixConfig>;
            gym_classes?: GymClassSession[];
            saas_config?: SaaSConfig;
          } | null;

          const nextTheme: AppThemeConfig =
            cloudSettings?.theme && Object.keys(cloudSettings.theme).length > 0
              ? {
                  ...DEFAULT_THEME,
                  ...cloudSettings.theme,
                  customAnatomy: { ...(cloudSettings.theme.customAnatomy || {}) },
                }
              : prev.theme;

          const nextProfile: UserProfile =
            cloudSettings?.profile && Object.keys(cloudSettings.profile).length > 0
              ? { ...prev.profile, ...cloudSettings.profile }
              : prev.profile;

          const nextPlans: MembershipPlan[] =
            Array.isArray(cloudSettings?.membership_plans) &&
            cloudSettings.membership_plans.length > 0
              ? cloudSettings.membership_plans
              : prev.membershipPlans;

          const nextPix: PixConfig =
            cloudSettings?.pix_config && Object.keys(cloudSettings.pix_config).length > 0
              ? { ...prev.pixConfig, ...cloudSettings.pix_config }
              : prev.pixConfig;

          const nextClasses: GymClassSession[] =
            Array.isArray(cloudSettings?.gym_classes) && cloudSettings.gym_classes.length > 0
              ? cloudSettings.gym_classes
              : prev.gymClasses;

          const nextSaaS: SaaSConfig =
            cloudSettings?.saas_config &&
            Array.isArray(cloudSettings.saas_config.gyms) &&
            cloudSettings.saas_config.gyms.length > 0
              ? cloudSettings.saas_config
              : prev.saasConfig;

          const cloudDev = nextSaaS.devCredentials;
          const cloudRootOwner = (nextSaaS.owners || []).find((o) => o.id === 'owner-root');

          return {
            ...prev,
            trainers: cloudTrainers.length ? cloudTrainers : prev.trainers,
            students: cloudStudents,
            activeStudentId: activeStillExists ? prev.activeStudentId : cloudStudents[0].id,
            sessions: cloudSessions.length ? cloudSessions : prev.sessions,
            exercises: [...customFromCloud, ...mergedBuiltIn],
            theme: nextTheme,
            profile: nextProfile,
            membershipPlans: nextPlans,
            pixConfig: nextPix,
            gymClasses: nextClasses,
            saasConfig: nextSaaS,
            devUsername: cloudDev?.username || prev.devUsername,
            devPassword: cloudDev?.password || prev.devPassword,
            ownerUsername: cloudRootOwner?.username || prev.ownerUsername,
            ownerPassword: cloudRootOwner?.password || prev.ownerPassword,
          };
        });

        setCloudStatus('synced');
      } catch {
        if (!cancelled) setCloudStatus('error');
      }
    }

    hydrateFromCloud();

    const channel = sb
      .channel('crosstraining-live-sync-v5')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'students' },
        (payload) => {
          if (payload.eventType === 'DELETE' && payload.old?.id) {
            const delId = String(payload.old.id);
            setState((prev) => {
              const remaining = prev.students.filter((s) => s.id !== delId);
              if (!remaining.length) return prev;
              return {
                ...prev,
                students: remaining,
                activeStudentId:
                  prev.activeStudentId === delId ? remaining[0].id : prev.activeStudentId,
              };
            });
          } else if (payload.new) {
            const updated = rowToStudent(payload.new as Record<string, unknown>);
            if (Date.now() - (lastLocalWriteRef.current[updated.id] || 0) < 2500) {
              return;
            }
            setState((prev) => {
              const exists = prev.students.some((s) => s.id === updated.id);
              return {
                ...prev,
                students: exists
                  ? prev.students.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
                  : [updated, ...prev.students],
              };
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'trainers' },
        (payload) => {
          if (payload.new) {
            const updated = rowToTrainer(payload.new as Record<string, unknown>);
            if (Date.now() - (lastLocalWriteRef.current[updated.id] || 0) < 2500) {
              return;
            }
            setState((prev) => {
              const exists = prev.trainers.some((t) => t.id === updated.id);
              return {
                ...prev,
                trainers: exists
                  ? prev.trainers.map((t) => (t.id === updated.id ? { ...t, ...updated } : t))
                  : [updated, ...prev.trainers],
              };
            });
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'workout_sessions' },
        (payload) => {
          if (!payload.new) return;
          const incoming = rowToSession(payload.new as Record<string, unknown>);
          setState((prev) => {
            if (prev.sessions.some((s) => s.id === incoming.id)) return prev;
            return { ...prev, sessions: [incoming, ...prev.sessions] };
          });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'app_settings' },
        (payload) => {
          if (!payload.new) return;
          if (Date.now() - (lastLocalWriteRef.current['app_settings'] || 0) < 2500) {
            return;
          }
          const row = payload.new as {
            id?: string;
            theme?: Partial<AppThemeConfig>;
            profile?: Partial<UserProfile>;
            membership_plans?: MembershipPlan[];
            pix_config?: Partial<PixConfig>;
            gym_classes?: GymClassSession[];
            saas_config?: SaaSConfig;
          };
          if (row.id && row.id !== getGymSettingsRowId()) {
            return;
          }
          setState((prev) => ({
            ...prev,
            theme:
              row.theme && Object.keys(row.theme).length > 0
                ? {
                    ...prev.theme,
                    ...row.theme,
                    customAnatomy: { ...(prev.theme.customAnatomy || {}), ...(row.theme.customAnatomy || {}) },
                  }
                : prev.theme,
            profile:
              row.profile && Object.keys(row.profile).length > 0
                ? { ...prev.profile, ...row.profile }
                : prev.profile,
            membershipPlans:
              Array.isArray(row.membership_plans) && row.membership_plans.length > 0
                ? row.membership_plans
                : prev.membershipPlans,
            pixConfig:
              row.pix_config && Object.keys(row.pix_config).length > 0
                ? { ...prev.pixConfig, ...row.pix_config }
                : prev.pixConfig,
            gymClasses:
              Array.isArray(row.gym_classes) && row.gym_classes.length > 0
                ? row.gym_classes
                : prev.gymClasses,
            saasConfig:
              row.saas_config && typeof row.saas_config === 'object'
                ? { ...prev.saasConfig, ...row.saas_config }
                : prev.saasConfig,
            devUsername: row.saas_config?.devCredentials?.username || prev.devUsername,
            devPassword: row.saas_config?.devCredentials?.password || prev.devPassword,
          }));
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      sb.removeChannel(channel);
    };
  }, []);

  // ================= REAL AUTHENTICATION =================
  const login = useCallback(
    (rawUsername: string, rawPassword: string): { ok: boolean; error?: string } => {
      const u = rawUsername.trim().toLowerCase();
      const p = rawPassword.trim();
      if (!u || !p) {
        return { ok: false, error: 'Informe usuário e senha.' };
      }

      // 1. Developer account (hidden, total access)
      if (u === state.devUsername.toLowerCase() && verifyPasswordSync(p, state.devPassword)) {
        setState((prev) => ({
          ...prev,
          authSession: { role: 'developer', userId: 'dev-root', displayName: 'Desenvolvedor' },
        }));
        return { ok: true };
      }

      // 2. Gym Owner / Manager accounts (supports multiple owners for multi-gym SaaS + legacy default owner)
      const uDigitsForOwner = u.replace(/\D/g, '');
      const ownerList = state.saasConfig.owners || [];
      const matchedOwner = ownerList.find((o) => {
        const oCpf = (o.cpf || '').replace(/\D/g, '');
        const userMatch =
          o.username.toLowerCase() === u ||
          (uDigitsForOwner.length === 11 && oCpf === uDigitsForOwner);
        return userMatch && verifyPasswordSync(p, o.password);
      });
      if (matchedOwner) {
        setState((prev) => ({
          ...prev,
          authSession: {
            role: 'owner',
            userId: matchedOwner.id,
            displayName: matchedOwner.name || prev.profile.name || 'Proprietário',
          },
        }));
        return { ok: true };
      }

      if (u === state.ownerUsername.toLowerCase() && verifyPasswordSync(p, state.ownerPassword)) {
        setState((prev) => ({
          ...prev,
          authSession: { role: 'owner', userId: 'owner-root', displayName: prev.profile.name || 'Proprietário' },
        }));
        return { ok: true };
      }

      // 3. Trainer account (sees ONLY students assigned to them!)
      const uDigits = u.replace(/\D/g, '');
      const matchedTrainer = state.trainers.find((t) => {
        const tCpfDigits = (t.cpf || '').replace(/\D/g, '');
        const userMatch =
          t.username.toLowerCase() === u ||
          (uDigits.length === 11 && tCpfDigits === uDigits);
        return userMatch && verifyPasswordSync(p, t.password);
      });
      if (matchedTrainer) {
        const assigned = state.students.filter((s) => s.trainerId === matchedTrainer.id);
        setState((prev) => ({
          ...prev,
          activeTrainerId: matchedTrainer.id,
          activeStudentId: assigned[0]?.id || prev.activeStudentId,
          authSession: {
            role: 'trainer',
            userId: matchedTrainer.id,
            displayName: matchedTrainer.name,
          },
        }));
        return { ok: true };
      }

      // 4. Student account (sees ONLY their own workout, progress & profile!)
      const matchedStudent = state.students.find((s) => {
        const sCpfDigits = (s.cpf || '').replace(/\D/g, '');
        const userMatch =
          s.username.toLowerCase() === u ||
          (uDigits.length === 11 && sCpfDigits === uDigits);
        return userMatch && verifyPasswordSync(p, s.password);
      });
      if (matchedStudent) {
        setState((prev) => ({
          ...prev,
          activeStudentId: matchedStudent.id,
          authSession: {
            role: 'student',
            userId: matchedStudent.id,
            displayName: matchedStudent.name,
          },
        }));
        return { ok: true };
      }

      return { ok: false, error: 'Usuário ou senha inválidos.' };
    },
    [state.devUsername, state.devPassword, state.ownerUsername, state.ownerPassword, state.trainers, state.students]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, authSession: null }));
  }, []);

  const getEffectiveOwners = (prev: PersistedState): OwnerAccount[] => {
    if (prev.saasConfig.owners && prev.saasConfig.owners.length > 0) {
      return prev.saasConfig.owners;
    }
    return [
      {
        id: 'owner-root',
        name: prev.profile.name || 'Proprietário',
        username: prev.ownerUsername,
        password: prev.ownerPassword,
        mustChangePassword: false,
        gymId: prev.saasConfig.activeGymId || 'gym-default',
        gymName: prev.profile.gymName || 'CrossTraining Arena',
        createdAtISO: new Date().toISOString(),
      },
    ];
  };

  const addOwner = useCallback(
    (
      owner: Omit<OwnerAccount, 'id' | 'createdAtISO'>
    ): { ok: boolean; error?: string } => {
      const cleanUser = owner.username.trim().toLowerCase();
      const cleanPass = owner.password.trim();
      if (!owner.name.trim() || !cleanUser || cleanPass.length < 4) {
        return { ok: false, error: 'Informe nome, login e senha (mín. 4 caracteres).' };
      }
      const existingOwners = getEffectiveOwners(state);
      const userTaken =
        cleanUser === state.devUsername.toLowerCase() ||
        existingOwners.some((o) => o.username.toLowerCase() === cleanUser) ||
        state.trainers.some((t) => t.username.toLowerCase() === cleanUser) ||
        state.students.some((s) => s.username.toLowerCase() === cleanUser);
      if (userTaken) {
        return {
          ok: false,
          error: `O login "@${cleanUser}" já está em uso. Escolha outro usuário exclusivo.`,
        };
      }

      const linkedId = owner.alsoTrainer ? `trainer-owner-${Date.now()}` : undefined;
      const created: OwnerAccount = {
        ...owner,
        id: `owner-${Date.now()}`,
        name: owner.name.trim(),
        username: cleanUser,
        password: hashPasswordSync(cleanPass),
        mustChangePassword: owner.mustChangePassword ?? true,
        gymId: owner.gymId || state.saasConfig.activeGymId || 'gym-default',
        gymName: owner.gymName.trim() || state.profile.gymName,
        alsoTrainer: Boolean(owner.alsoTrainer),
        linkedTrainerId: linkedId,
        specialty: owner.specialty?.trim() || (owner.alsoTrainer ? 'Gestor & Personal Trainer' : undefined),
        cref: owner.cref?.trim() || undefined,
        createdAtISO: new Date().toISOString(),
      };

      setState((prev) => {
        const list = getEffectiveOwners(prev);
        let nextTrainers = prev.trainers;
        if (created.alsoTrainer && linkedId) {
          const linkedTrainer: TrainerAccount = {
            id: linkedId,
            name: created.name,
            username: created.username,
            password: created.password,
            mustChangePassword: false,
            cpf: created.cpf,
            specialty: created.specialty || 'Gestor & Personal Trainer',
            cref: created.cref,
          };
          nextTrainers = [linkedTrainer, ...prev.trainers];
          syncTrainerToCloud(linkedTrainer);
        }
        const nextSaas: SaaSConfig = {
          ...prev.saasConfig,
          owners: [created, ...list],
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: prev.gymClasses,
          saasConfig: nextSaas,
        });
        return { ...prev, trainers: nextTrainers, saasConfig: nextSaas };
      });
      return { ok: true };
    },
    [state, syncAppSettingsToCloud, syncTrainerToCloud]
  );

  const updateOwner = useCallback(
    (
      ownerId: string,
      patch: Partial<
        Pick<
          OwnerAccount,
          'name' | 'username' | 'cpf' | 'phone' | 'email' | 'gymName' | 'gymId' | 'alsoTrainer' | 'specialty' | 'cref'
        >
      >
    ): { ok: boolean; error?: string } => {
      const cleanUser = patch.username ? patch.username.trim().toLowerCase() : undefined;
      if (cleanUser) {
        const existingOwners = getEffectiveOwners(state);
        const currentOw = existingOwners.find((o) => o.id === ownerId);
        const taken =
          cleanUser === state.devUsername.toLowerCase() ||
          existingOwners.some((o) => o.id !== ownerId && o.username.toLowerCase() === cleanUser) ||
          state.trainers.some(
            (t) => t.id !== currentOw?.linkedTrainerId && t.username.toLowerCase() === cleanUser
          ) ||
          state.students.some((s) => s.username.toLowerCase() === cleanUser);
        if (taken) {
          return { ok: false, error: `O login "@${cleanUser}" já está em uso por outro usuário.` };
        }
      }

      setState((prev) => {
        const list = getEffectiveOwners(prev);
        let nextTrainers = [...prev.trainers];

        const nextOwners = list.map((o) => {
          if (o.id !== ownerId) return o;
          const nextAlsoTrainer =
            patch.alsoTrainer !== undefined ? patch.alsoTrainer : Boolean(o.alsoTrainer);
          const linkedId = nextAlsoTrainer
            ? o.linkedTrainerId || `trainer-owner-${o.id}`
            : o.linkedTrainerId;
          const updatedOwner: OwnerAccount = {
            ...o,
            ...patch,
            ...(cleanUser ? { username: cleanUser } : {}),
            ...(patch.name ? { name: patch.name.trim() } : {}),
            alsoTrainer: nextAlsoTrainer,
            linkedTrainerId: nextAlsoTrainer ? linkedId : undefined,
            specialty:
              patch.specialty !== undefined
                ? patch.specialty.trim() || 'Gestor & Personal Trainer'
                : o.specialty || (nextAlsoTrainer ? 'Gestor & Personal Trainer' : undefined),
            cref: patch.cref !== undefined ? patch.cref.trim() || undefined : o.cref,
          };

          if (nextAlsoTrainer && linkedId) {
            const existingTr = nextTrainers.find((t) => t.id === linkedId);
            const syncedTrainer: TrainerAccount = {
              id: linkedId,
              name: updatedOwner.name,
              username: updatedOwner.username,
              password: updatedOwner.password,
              mustChangePassword: false,
              cpf: updatedOwner.cpf,
              specialty: updatedOwner.specialty || 'Gestor & Personal Trainer',
              cref: updatedOwner.cref,
              avatarUrl: existingTr?.avatarUrl,
            };
            if (existingTr) {
              nextTrainers = nextTrainers.map((t) => (t.id === linkedId ? syncedTrainer : t));
            } else {
              nextTrainers = [syncedTrainer, ...nextTrainers];
            }
            syncTrainerToCloud(syncedTrainer);
          } else if (!nextAlsoTrainer && o.linkedTrainerId) {
            // Only remove linked trainer if no students are assigned to them (prevents orphan students)
            const hasAssignedStudents = prev.students.some(
              (s) => s.trainerId === o.linkedTrainerId
            );
            if (!hasAssignedStudents && nextTrainers.length > 1) {
              nextTrainers = nextTrainers.filter((t) => t.id !== o.linkedTrainerId);
              if (supabase) {
                supabase.from('trainers').delete().eq('id', o.linkedTrainerId).then(() => {});
              }
            }
          }

          return updatedOwner;
        });

        const isRoot = ownerId === 'owner-root';
        const nextProfile = isRoot
          ? {
              ...prev.profile,
              ...(patch.name ? { name: patch.name.trim() } : {}),
              ...(patch.gymName ? { gymName: patch.gymName.trim() } : {}),
            }
          : prev.profile;
        const nextSaas: SaaSConfig = { ...prev.saasConfig, owners: nextOwners };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: nextProfile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: prev.gymClasses,
          saasConfig: nextSaas,
        });
        return {
          ...prev,
          trainers: nextTrainers,
          profile: nextProfile,
          ownerUsername: isRoot && cleanUser ? cleanUser : prev.ownerUsername,
          saasConfig: nextSaas,
        };
      });
      return { ok: true };
    },
    [state, syncAppSettingsToCloud, syncTrainerToCloud]
  );

  const resetOwnerPassword = useCallback(
    (ownerId: string, newPassword: string, forceChangeOnNextLogin = false) => {
      const clean = newPassword.trim();
      if (clean.length < 4) return;
      const hashed = hashPasswordSync(clean);
      setState((prev) => {
        const list = getEffectiveOwners(prev);
        const target = list.find((o) => o.id === ownerId);
        const nextOwners = list.map((o) =>
          o.id === ownerId
            ? { ...o, password: hashed, mustChangePassword: forceChangeOnNextLogin }
            : o
        );
        const withOwners: PersistedState = {
          ...prev,
          saasConfig: { ...prev.saasConfig, owners: nextOwners },
        };
        const nextSaas = target
          ? appendAudit(withOwners, {
              action: 'reset_password',
              actionLabel: 'Alterou Senha de Gestor',
              targetRole: 'owner',
              targetName: target.name,
              targetUsername: target.username,
            })
          : withOwners.saasConfig;
        const isRoot = ownerId === 'owner-root';
        return {
          ...prev,
          ownerPassword: isRoot ? hashed : prev.ownerPassword,
          saasConfig: nextSaas,
        };
      });
    },
    [syncAppSettingsToCloud]
  );

  const deleteOwner = useCallback(
    (ownerId: string, reason?: string) => {
      setState((prev) => {
        const list = getEffectiveOwners(prev);
        if (list.length <= 1) return prev;
        const target = list.find((o) => o.id === ownerId);
        const remaining = list.filter((o) => o.id !== ownerId);
        const withRemaining: PersistedState = {
          ...prev,
          saasConfig: { ...prev.saasConfig, owners: remaining },
        };
        const nextSaas = target
          ? appendAudit(withRemaining, {
              action: 'delete_owner',
              actionLabel: 'Excluiu Gestor',
              targetRole: 'owner',
              targetName: target.name,
              targetUsername: target.username,
              reason,
            })
          : withRemaining.saasConfig;
        return {
          ...prev,
          saasConfig: nextSaas,
        };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateDevCredentials = useCallback(
    (username: string, password: string) => {
      const cleanUser = username.trim().toLowerCase();
      const cleanPass = password.trim();
      if (!cleanUser) return;
      setState((prev) => {
        const nextPassword = cleanPass.length >= 4 ? hashPasswordSync(cleanPass) : prev.devPassword;
        const nextSaas: SaaSConfig = {
          ...prev.saasConfig,
          devCredentials: {
            username: cleanUser,
            password: nextPassword,
          },
        };
        // Persist immediately to Supabase (no debounce) so relogin/other devices work right away
        if (supabase) {
          lastLocalWriteRef.current['app_settings'] = Date.now();
          supabase
            .from('app_settings')
            .upsert({
              id: getGymSettingsRowId(),
              gym_id: getActiveGymId(),
              theme: prev.theme,
              profile: prev.profile,
              membership_plans: prev.membershipPlans,
              pix_config: prev.pixConfig,
              gym_classes: prev.gymClasses,
              saas_config: nextSaas,
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }
        return {
          ...prev,
          devUsername: cleanUser,
          devPassword: nextPassword,
          saasConfig: nextSaas,
        };
      });
    },
    []
  );

  const updateOwnerCredentials = useCallback(
    (username: string, password: string) => {
      if (!username.trim() || password.trim().length < 4) return;
      const cleanUser = username.trim().toLowerCase();
      const hashed = hashPasswordSync(password.trim());
      setState((prev) => {
        const list = getEffectiveOwners(prev).map((o) =>
          o.id === 'owner-root' ? { ...o, username: cleanUser, password: hashed } : o
        );
        const nextSaas: SaaSConfig = { ...prev.saasConfig, owners: list };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: prev.gymClasses,
          saasConfig: nextSaas,
        });
        return {
          ...prev,
          ownerUsername: cleanUser,
          ownerPassword: hashed,
          saasConfig: nextSaas,
        };
      });
    },
    [syncAppSettingsToCloud]
  );

  const dismissImportBanner = useCallback(() => setImportBanner(null), []);

  const setActiveStudentId = useCallback((studentId: string) => {
    setState((prev) => ({ ...prev, activeStudentId: studentId }));
  }, []);

  const setActiveTrainerId = useCallback((trainerId: string) => {
    setState((prev) => ({ ...prev, activeTrainerId: trainerId }));
  }, []);

  const addTrainer = useCallback(
    (trainer: Omit<TrainerAccount, 'id'>) => {
      if (trainer.cpf && findBySameCPF(state.trainers, trainer.cpf)) {
        return;
      }
      const created: TrainerAccount = {
        ...trainer,
        username: trainer.username.trim().toLowerCase(),
        password: hashPasswordSync(trainer.password.trim() || '123456'),
        mustChangePassword: trainer.mustChangePassword ?? true,
        id: `trainer-${Date.now()}`,
      };
      setState((prev) => ({
        ...prev,
        trainers: [created, ...prev.trainers],
        activeTrainerId: created.id,
      }));
      syncTrainerToCloud(created);
    },
    [syncTrainerToCloud]
  );

  const updateTrainer = useCallback(
    (trainerId: string, patch: Partial<TrainerAccount>) => {
      setState((prev) => {
        const cleanPatch = {
          ...patch,
          ...(patch.username ? { username: patch.username.trim().toLowerCase() } : {}),
          ...(patch.name ? { name: patch.name.trim() } : {}),
        };
        const nextTrainers = prev.trainers.map((t) =>
          t.id === trainerId ? { ...t, ...cleanPatch } : t
        );
        const updated = nextTrainers.find((t) => t.id === trainerId);
        if (updated) syncTrainerToCloud(updated);
        const nextSession =
          prev.authSession?.role === 'trainer' &&
          prev.authSession.userId === trainerId &&
          cleanPatch.name
            ? { ...prev.authSession, displayName: cleanPatch.name }
            : prev.authSession;
        return { ...prev, trainers: nextTrainers, authSession: nextSession };
      });
    },
    [syncTrainerToCloud]
  );

  const appendAudit = (
    prev: PersistedState,
    entry: Omit<AuditLogEntry, 'id' | 'actorRole' | 'actorName' | 'actorId' | 'createdAtISO'>
  ): SaaSConfig => {
    const actor = prev.authSession;
    const fullEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorRole: actor?.role || 'owner',
      actorName: actor?.displayName || 'Sistema',
      actorId: actor?.userId || 'system',
      createdAtISO: new Date().toISOString(),
      ...entry,
    };
    const nextSaas: SaaSConfig = {
      ...prev.saasConfig,
      auditLogs: [fullEntry, ...(prev.saasConfig.auditLogs || [])].slice(0, 200),
    };
    syncAppSettingsToCloud({
      theme: prev.theme,
      profile: prev.profile,
      membershipPlans: prev.membershipPlans,
      pixConfig: prev.pixConfig,
      gymClasses: prev.gymClasses,
      saasConfig: nextSaas,
    });
    return nextSaas;
  };

  const verifyOperatorPassword = useCallback(
    (rawPassword: string): boolean => {
      const p = rawPassword.trim();
      if (!p || !state.authSession) return false;
      if (state.authSession.role === 'developer') {
        return verifyPasswordSync(p, state.devPassword);
      }
      if (state.authSession.role === 'owner') {
        const list = getEffectiveOwners(state);
        const ow = list.find((o) => o.id === state.authSession?.userId);
        return ow ? verifyPasswordSync(p, ow.password) : verifyPasswordSync(p, state.ownerPassword);
      }
      if (state.authSession.role === 'trainer') {
        const tr = state.trainers.find((t) => t.id === state.authSession?.userId);
        return tr ? verifyPasswordSync(p, tr.password) : false;
      }
      return false;
    },
    [state.authSession, state.devPassword, state.ownerPassword, state.trainers]
  );

  const deleteTrainer = useCallback(
    (trainerId: string, reason?: string) => {
      setState((prev) => {
        if (prev.trainers.length <= 1) return prev;
        const target = prev.trainers.find((t) => t.id === trainerId);
        const remaining = prev.trainers.filter((t) => t.id !== trainerId);
        const fallbackTrainerId = remaining[0].id;
        const nextSaas = target
          ? appendAudit(prev, {
              action: 'delete_trainer',
              actionLabel: 'Excluiu Treinador',
              targetRole: 'trainer',
              targetName: target.name,
              targetUsername: target.username,
              reason,
            })
          : prev.saasConfig;
        return {
          ...prev,
          saasConfig: nextSaas,
          trainers: remaining,
          activeTrainerId:
            prev.activeTrainerId === trainerId ? fallbackTrainerId : prev.activeTrainerId,
          students: prev.students.map((s) =>
            s.trainerId === trainerId ? { ...s, trainerId: fallbackTrainerId } : s
          ),
        };
      });
      if (supabase) {
        supabase.from('trainers').delete().eq('id', trainerId).then(() => {});
      }
    },
    [syncAppSettingsToCloud]
  );

  const addStudent = useCallback(
    (
      student: Omit<
        Student,
        'id' | 'enabledExercises' | 'customWorkoutTitle' | 'weightHistory' | 'injuries' | 'membership'
      > & {
        planId?: BillingCycle;
        paymentMethod?: PaymentMethod;
        paidImmediately?: boolean;
      }
    ) => {
      const { planId, paymentMethod, paidImmediately, ...studentFields } = student;
      if (studentFields.cpf && findBySameCPF(state.students, studentFields.cpf)) {
        return;
      }
      const newId = `student-${Date.now()}`;
      setState((prev) => {
        const chosenPlan = getPlanById(prev.membershipPlans, planId || 'mensal');
        const enrollmentSeed = prev.students.length + 1;
        const membership = createInitialMembership({
          studentId: newId,
          plan: chosenPlan,
          paymentMethod: paymentMethod || 'PIX',
          autoRenew: true,
          paidImmediately: paidImmediately ?? true,
          enrollmentCode: generateEnrollmentCode(enrollmentSeed),
        });
        const newStudent: Student = {
          ...studentFields,
          username: studentFields.username.trim().toLowerCase(),
          password: hashPasswordSync(studentFields.password.trim() || '123456'),
          mustChangePassword: studentFields.mustChangePassword ?? true,
          id: newId,
          customWorkoutTitle: '',
          weightHistory: [
            { dateISO: new Date().toISOString(), weightKg: studentFields.bodyWeightKg },
          ],
          injuries: [],
          enabledExercises: [],
          workoutSplits: [],
          activeSplitId: undefined,
          assessments: [],
          checkIns: [],
          membership,
        };
        syncStudentToCloud(newStudent);
        return {
          ...prev,
          students: [newStudent, ...prev.students],
          activeStudentId: newStudent.id,
        };
      });
    },
    [syncStudentToCloud]
  );

  // ================= MEMBERSHIP PLANS & RECURRING BILLING =================
  const updateMembershipPlan = useCallback(
    (planId: BillingCycle, patch: Partial<Pick<MembershipPlan, 'priceBRL' | 'description' | 'active'>>) => {
      setState((prev) => {
        const nextPlans = prev.membershipPlans.map((p) =>
          p.id === planId ? { ...p, ...patch } : p
        );
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: nextPlans,
          pixConfig: prev.pixConfig,
        });
        return { ...prev, membershipPlans: nextPlans };
      });
    },
    [syncAppSettingsToCloud]
  );

  const enrollOrChangeStudentPlan = useCallback(
    (
      studentId: string,
      params: {
        planId: BillingCycle;
        customPriceBRL?: number;
        paymentMethod?: PaymentMethod;
        autoRenew?: boolean;
        paidImmediately?: boolean;
        startDateISO?: string;
      }
    ) => {
      setState((prev) => {
        const plan = getPlanById(prev.membershipPlans, params.planId);
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const existingCharges = s.membership?.charges || [];
          const fresh = createInitialMembership({
            studentId,
            plan,
            customPriceBRL: params.customPriceBRL,
            startDateISO: params.startDateISO || new Date().toISOString(),
            paymentMethod: params.paymentMethod || s.membership?.paymentMethod || 'PIX',
            autoRenew: params.autoRenew ?? s.membership?.autoRenew ?? true,
            paidImmediately: params.paidImmediately ?? false,
            enrollmentCode: s.membership?.enrollmentCode || generateEnrollmentCode(),
          });
          // Keep previous paid/cancelled history while replacing active cycle with the new plan's single charge
          const preservedHistory = existingCharges.filter(
            (c) => c.status === 'pago' || c.status === 'cancelado'
          );
          const merged: StudentMembership = {
            ...fresh,
            charges: [...fresh.charges, ...preservedHistory],
          };
          return {
            ...s,
            membership: {
              ...merged,
              status: computeMembershipStatus(merged),
            },
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const markChargePaid = useCallback(
    (studentId: string, chargeId: string, paymentMethod?: PaymentMethod) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId || !s.membership) return s;
          const nextCharges = s.membership.charges.map((c) =>
            c.id === chargeId
              ? {
                  ...c,
                  status: 'pago' as const,
                  paidAtISO: new Date().toISOString(),
                  paymentMethod: paymentMethod || c.paymentMethod || s.membership!.paymentMethod,
                }
              : c
          );
          const nextMembership: StudentMembership = {
            ...s.membership,
            charges: nextCharges,
          };
          return {
            ...s,
            membership: {
              ...nextMembership,
              status: computeMembershipStatus(nextMembership),
            },
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const generateNextStudentCharge = useCallback(
    (studentId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId || !s.membership) return s;
          const plan = getPlanById(prev.membershipPlans, s.membership.planId);
          const nextMembership = generateNextCycleCharge(studentId, s.membership, plan);
          return { ...s, membership: nextMembership };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const updateStudentMembershipSettings = useCallback(
    (
      studentId: string,
      patch: {
        autoRenew?: boolean;
        paymentMethod?: PaymentMethod;
        status?: MembershipStatus;
        priceBRL?: number;
      }
    ) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId || !s.membership) return s;
          const nextMembership: StudentMembership = {
            ...s.membership,
            ...patch,
          };
          const resolvedStatus =
            patch.status === 'ativa'
              ? computeMembershipStatus({ ...nextMembership, status: 'ativa' })
              : patch.status ?? computeMembershipStatus(nextMembership);
          return {
            ...s,
            membership: {
              ...nextMembership,
              status: resolvedStatus,
            },
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const assignStudentTrainer = useCallback(
    (studentId: string, trainerId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, trainerId } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const resetStudentPassword = useCallback(
    (studentId: string, newPassword: string, forceChangeOnNextLogin = true) => {
      const clean = newPassword.trim();
      if (clean.length < 4) return;
      const hashed = hashPasswordSync(clean);
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? { ...s, password: hashed, mustChangePassword: forceChangeOnNextLogin }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        const nextSaas = updated
          ? appendAudit(prev, {
              action: 'reset_password',
              actionLabel: 'Redefiniu Senha de Aluno',
              targetRole: 'student',
              targetName: updated.name,
              targetUsername: updated.username,
            })
          : prev.saasConfig;
        return { ...prev, saasConfig: nextSaas, students: nextStudents };
      });
    },
    [syncStudentToCloud, syncAppSettingsToCloud]
  );

  const resetTrainerPassword = useCallback(
    (trainerId: string, newPassword: string, forceChangeOnNextLogin = true) => {
      const clean = newPassword.trim();
      if (clean.length < 4) return;
      const hashed = hashPasswordSync(clean);
      setState((prev) => {
        const nextTrainers = prev.trainers.map((t) =>
          t.id === trainerId
            ? { ...t, password: hashed, mustChangePassword: forceChangeOnNextLogin }
            : t
        );
        const updated = nextTrainers.find((t) => t.id === trainerId);
        if (updated) syncTrainerToCloud(updated);
        const nextSaas = updated
          ? appendAudit(prev, {
              action: 'reset_password',
              actionLabel: 'Redefiniu Senha de Treinador',
              targetRole: 'trainer',
              targetName: updated.name,
              targetUsername: updated.username,
            })
          : prev.saasConfig;
        return { ...prev, saasConfig: nextSaas, trainers: nextTrainers };
      });
    },
    [syncTrainerToCloud, syncAppSettingsToCloud]
  );

  const completeFirstLoginPasswordChange = useCallback(
    (newPassword: string) => {
      const clean = newPassword.trim();
      if (clean.length < 4 || !state.authSession) return;
      if (state.authSession.role === 'student') {
        resetStudentPassword(state.authSession.userId, clean, false);
      } else if (state.authSession.role === 'trainer') {
        resetTrainerPassword(state.authSession.userId, clean, false);
      } else if (state.authSession.role === 'owner') {
        resetOwnerPassword(state.authSession.userId, clean, false);
      }
    },
    [state.authSession, resetStudentPassword, resetTrainerPassword, resetOwnerPassword]
  );

  const updateStudentAvatar = useCallback(
    (studentId: string, avatarUrl: string | undefined) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, avatarUrl } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const updateStudent = useCallback(
    (
      studentId: string,
      patch: Partial<
        Pick<
          Student,
          | 'name'
          | 'username'
          | 'trainerId'
          | 'gender'
          | 'goal'
          | 'level'
          | 'bodyWeightKg'
          | 'notes'
          | 'avatarUrl'
        >
      >
    ) => {
      setState((prev) => {
        const cleanPatch = {
          ...patch,
          ...(patch.username ? { username: patch.username.trim().toLowerCase() } : {}),
          ...(patch.name ? { name: patch.name.trim() } : {}),
        };
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, ...cleanPatch } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        const nextSession =
          prev.authSession?.role === 'student' &&
          prev.authSession.userId === studentId &&
          cleanPatch.name
            ? { ...prev.authSession, displayName: cleanPatch.name }
            : prev.authSession;
        return { ...prev, students: nextStudents, authSession: nextSession };
      });
    },
    [syncStudentToCloud]
  );

  const deleteStudent = useCallback(
    (studentId: string, reason?: string) => {
      setState((prev) => {
        if (prev.students.length <= 1) return prev;
        const target = prev.students.find((s) => s.id === studentId);
        const remaining = prev.students.filter((s) => s.id !== studentId);
        const nextSaas = target
          ? appendAudit(prev, {
              action: 'delete_student',
              actionLabel: 'Excluiu Aluno',
              targetRole: 'student',
              targetName: target.name,
              targetUsername: target.username,
              reason,
            })
          : prev.saasConfig;
        return {
          ...prev,
          saasConfig: nextSaas,
          students: remaining,
          activeStudentId:
            prev.activeStudentId === studentId ? remaining[0].id : prev.activeStudentId,
        };
      });
      if (supabase) {
        supabase.from('students').delete().eq('id', studentId).then(() => {});
      }
    },
    [syncAppSettingsToCloud]
  );

  const updateStudentWorkoutTitle = useCallback(
    (studentId: string, title: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, customWorkoutTitle: title } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const updateStudentGender = useCallback(
    (studentId: string, gender: Student['gender']) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, gender } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const logBodyWeight = useCallback(
    (studentId: string, weightKg: number) => {
      if (weightKg <= 0) return;
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                bodyWeightKg: weightKg,
                weightHistory: [
                  ...s.weightHistory,
                  { dateISO: new Date().toISOString(), weightKg },
                ],
              }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const addInjury = useCallback(
    (studentId: string, muscle: MuscleGroup, note: string) => {
      if (!note.trim()) return;
      const rec: InjuryRecord = {
        id: `inj-${Date.now()}`,
        muscle,
        note: note.trim(),
        dateISO: new Date().toISOString(),
        active: true,
      };
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, injuries: [rec, ...s.injuries] } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const toggleInjuryActive = useCallback(
    (studentId: string, injuryId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                injuries: s.injuries.map((inj) =>
                  inj.id === injuryId ? { ...inj, active: !inj.active } : inj
                ),
              }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const toggleStudentExercise = useCallback(
    (studentId: string, exercise: Exercise) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const exists = s.enabledExercises.some((e) => e.exerciseId === exercise.id);
          const nextEnabled = exists
            ? s.enabledExercises.filter((e) => e.exerciseId !== exercise.id)
            : [
                ...s.enabledExercises,
                {
                  exerciseId: exercise.id,
                  sets: exercise.defaultSets,
                  reps: exercise.defaultReps,
                  restSeconds: exercise.defaultRestSeconds,
                  targetWeightKg: exercise.defaultWeightKg,
                },
              ];
          const activeSplitId = s.activeSplitId || s.workoutSplits?.[0]?.id;
          let nextSplits = s.workoutSplits;
          let nextActiveSplitId = activeSplitId;
          let nextTitle = s.customWorkoutTitle;
          if (s.workoutSplits?.length) {
            nextSplits = s.workoutSplits.map((sp) =>
              sp.id === activeSplitId ? { ...sp, exercises: nextEnabled } : sp
            );
          } else if (nextEnabled.length > 0) {
            const autoId = `split-${s.id}-a-${Date.now()}`;
            nextSplits = [
              {
                id: autoId,
                label: 'A',
                title: s.customWorkoutTitle || 'Treino Personalizado',
                exercises: nextEnabled,
              },
            ];
            nextActiveSplitId = autoId;
            if (!nextTitle) nextTitle = 'Treino A — Treino Personalizado';
          }
          return {
            ...s,
            enabledExercises: nextEnabled,
            workoutSplits: nextSplits,
            activeSplitId: nextActiveSplitId,
            customWorkoutTitle: nextTitle,
            workoutUpdatedAtISO: new Date().toISOString(),
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const updateStudentExerciseTarget = useCallback(
    (studentId: string, exerciseId: string, patch: Partial<WorkoutExerciseTarget>) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const nextEnabled = s.enabledExercises.map((item) =>
            item.exerciseId === exerciseId ? { ...item, ...patch } : item
          );
          const activeSplitId = s.activeSplitId || s.workoutSplits?.[0]?.id;
          let nextSplits = s.workoutSplits;
          let nextActiveSplitId = activeSplitId;
          let nextTitle = s.customWorkoutTitle;
          if (s.workoutSplits?.length) {
            nextSplits = s.workoutSplits.map((sp) =>
              sp.id === activeSplitId ? { ...sp, exercises: nextEnabled } : sp
            );
          } else if (nextEnabled.length > 0) {
            const autoId = `split-${s.id}-a-${Date.now()}`;
            nextSplits = [
              {
                id: autoId,
                label: 'A',
                title: s.customWorkoutTitle || 'Treino Personalizado',
                exercises: nextEnabled,
              },
            ];
            nextActiveSplitId = autoId;
            if (!nextTitle) nextTitle = 'Treino A — Treino Personalizado';
          }
          return {
            ...s,
            enabledExercises: nextEnabled,
            workoutSplits: nextSplits,
            activeSplitId: nextActiveSplitId,
            customWorkoutTitle: nextTitle,
            workoutUpdatedAtISO: new Date().toISOString(),
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  // ================= PIX CONFIG, SPLITS (A/B/C/D/E), ASSESSMENTS & CHECK-IN =================
  const updatePixConfig = useCallback(
    (patch: Partial<PixConfig>) => {
      setState((prev) => {
        const nextPix = { ...prev.pixConfig, ...patch };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: nextPix,
        });
        return { ...prev, pixConfig: nextPix };
      });
    },
    [syncAppSettingsToCloud]
  );

  const selectStudentSplit = useCallback(
    (studentId: string, splitId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId || !s.workoutSplits) return s;
          const target = s.workoutSplits.find((sp) => sp.id === splitId);
          if (!target) return s;
          return {
            ...s,
            activeSplitId: target.id,
            customWorkoutTitle: `Treino ${target.label} — ${target.title}`,
            enabledExercises: target.exercises,
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const addStudentSplit = useCallback(
    (studentId: string, title: string) => {
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const existing: StudentWorkoutSplit[] = s.workoutSplits?.length
            ? s.workoutSplits
            : [
                {
                  id: `split-${s.id}-a`,
                  label: 'A',
                  title: s.customWorkoutTitle || 'Treino Principal',
                  exercises: s.enabledExercises,
                },
              ];
          const used = new Set(existing.map((sp) => sp.label));
          const nextLabel = letters.find((l) => !used.has(l)) || String(existing.length + 1);
          const created: StudentWorkoutSplit = {
            id: `split-${Date.now()}`,
            label: nextLabel,
            title: title.trim() || `Divisão ${nextLabel}`,
            exercises: [],
          };
          return {
            ...s,
            workoutSplits: [...existing, created],
            activeSplitId: created.id,
            customWorkoutTitle: `Treino ${created.label} — ${created.title}`,
            enabledExercises: [],
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const deleteStudentSplit = useCallback(
    (studentId: string, splitId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId || !s.workoutSplits) return s;
          const remaining = s.workoutSplits.filter((sp) => sp.id !== splitId);
          if (remaining.length === 0) {
            return {
              ...s,
              workoutSplits: [],
              activeSplitId: undefined,
              customWorkoutTitle: '',
              enabledExercises: [],
            };
          }
          const nextActive = remaining[0];
          return {
            ...s,
            workoutSplits: remaining,
            activeSplitId: nextActive.id,
            customWorkoutTitle: `Treino ${nextActive.label} — ${nextActive.title}`,
            enabledExercises: nextActive.exercises,
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const updateStudentWeeklySchedule = useCallback(
    (studentId: string, weeklySchedule: WeeklySchedule) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                weeklySchedule,
                workoutUpdatedAtISO: new Date().toISOString(),
              }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const clearStudentWorkouts = useCallback(
    (studentId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                workoutSplits: [],
                activeSplitId: undefined,
                weeklySchedule: {},
                customWorkoutTitle: '',
                enabledExercises: [],
              }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const removeExerciseFromSplit = useCallback(
    (studentId: string, splitId: string, exerciseId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          const nextSplits = (s.workoutSplits || []).map((sp) =>
            sp.id === splitId
              ? { ...sp, exercises: sp.exercises.filter((e) => e.exerciseId !== exerciseId) }
              : sp
          );
          const isCurrent = (s.activeSplitId || s.workoutSplits?.[0]?.id) === splitId;
          const nextEnabled = isCurrent
            ? s.enabledExercises.filter((e) => e.exerciseId !== exerciseId)
            : s.enabledExercises;
          return {
            ...s,
            workoutSplits: nextSplits,
            enabledExercises: nextEnabled,
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const applyPresetSplitsToStudent = useCallback(
    (
      studentId: string,
      presetKey: NationalPresetLetter | 'ABC'
    ) => {
      const ts = Date.now();
      const buildSplit = (letter: NationalPresetLetter): StudentWorkoutSplit => {
        const tpl =
          NATIONAL_GYM_PRESETS.find((p) => p.letter === letter) || NATIONAL_GYM_PRESETS[0];
        return {
          id: `split-${ts}-${tpl.letter.toLowerCase()}`,
          label: tpl.letter,
          title: tpl.title,
          exercises: tpl.exercises.map((e) => ({ ...e })),
        };
      };

      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;

          if (presetKey === 'ABC') {
            const kitSplits = [buildSplit('A'), buildSplit('B'), buildSplit('C')];
            const first = kitSplits[0];
            return {
              ...s,
              workoutSplits: kitSplits,
              activeSplitId: first.id,
              customWorkoutTitle: `Treino ${first.label} — ${first.title}`,
              enabledExercises: first.exercises,
              workoutUpdatedAtISO: new Date().toISOString(),
            };
          }

          const chosen = buildSplit(presetKey);
          const existing = s.workoutSplits || [];
          const filtered = existing.filter((sp) => sp.label !== chosen.label);
          const nextSplits = [...filtered, chosen].sort((a, b) =>
            a.label.localeCompare(b.label)
          );
          return {
            ...s,
            workoutSplits: nextSplits,
            activeSplitId: chosen.id,
            customWorkoutTitle: `Treino ${chosen.label} — ${chosen.title}`,
            enabledExercises: chosen.exercises,
            workoutUpdatedAtISO: new Date().toISOString(),
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const applyGeneratedPlanToStudent = useCallback(
    (
      studentId: string,
      splits: StudentWorkoutSplit[],
      weeklySchedule: WeeklySchedule
    ) => {
      if (!splits.length) return;
      const first = splits[0];
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            workoutSplits: splits,
            activeSplitId: first.id,
            customWorkoutTitle: `Treino ${first.label} — ${first.title}`,
            enabledExercises: first.exercises,
            weeklySchedule,
            workoutUpdatedAtISO: new Date().toISOString(),
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const addBodyAssessment = useCallback(
    (studentId: string, assessment: Omit<BodyAssessment, 'id' | 'bmi'>) => {
      const heightM = Math.max(1.0, assessment.heightCm / 100);
      const bmi = Number((assessment.weightKg / (heightM * heightM)).toFixed(1));
      const full: BodyAssessment = {
        ...assessment,
        id: `assess-${Date.now()}`,
        bmi,
      };
      setState((prev) => {
        const nextStudents = prev.students.map((s) => {
          if (s.id !== studentId) return s;
          return {
            ...s,
            bodyWeightKg: assessment.weightKg,
            weightHistory: [
              ...s.weightHistory,
              { dateISO: assessment.dateISO, weightKg: assessment.weightKg },
            ],
            assessments: [full, ...(s.assessments || [])],
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const deleteBodyAssessment = useCallback(
    (studentId: string, assessmentId: string) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? {
                ...s,
                assessments: (s.assessments || []).filter((a) => a.id !== assessmentId),
              }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const saveStudentAnamnesis = useCallback(
    (studentId: string, anamnesis: Omit<AnamnesisRecord, 'updatedAtISO'>) => {
      const full: AnamnesisRecord = {
        ...anamnesis,
        updatedAtISO: new Date().toISOString(),
      };
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, anamnesis: full } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const addGymClass = useCallback(
    (cls: Omit<GymClassSession, 'id' | 'enrolledStudentIds'>) => {
      const created: GymClassSession = {
        ...cls,
        id: `cls-${Date.now()}`,
        enrolledStudentIds: [],
      };
      setState((prev) => {
        const nextClasses = [created, ...prev.gymClasses];
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: nextClasses,
        });
        return { ...prev, gymClasses: nextClasses };
      });
    },
    [syncAppSettingsToCloud]
  );

  const deleteGymClass = useCallback(
    (classId: string) => {
      setState((prev) => {
        const nextClasses = prev.gymClasses.filter((c) => c.id !== classId);
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: nextClasses,
        });
        return { ...prev, gymClasses: nextClasses };
      });
    },
    [syncAppSettingsToCloud]
  );

  const toggleStudentClassBooking = useCallback(
    (classId: string, studentId: string): { ok: boolean; message: string } => {
      const target = state.gymClasses.find((c) => c.id === classId);
      if (!target) return { ok: false, message: 'Aula não encontrada.' };
      const already = target.enrolledStudentIds.includes(studentId);
      if (!already && target.enrolledStudentIds.length >= target.capacity) {
        return { ok: false, message: 'Turma lotada! Sem vagas disponíveis.' };
      }
      setState((prev) => {
        const nextClasses = prev.gymClasses.map((c) => {
          if (c.id !== classId) return c;
          const nextIds = already
            ? c.enrolledStudentIds.filter((id) => id !== studentId)
            : [...c.enrolledStudentIds, studentId];
          return { ...c, enrolledStudentIds: nextIds };
        });
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          gymClasses: nextClasses,
        });
        return { ...prev, gymClasses: nextClasses };
      });
      return {
        ok: true,
        message: already ? 'Reserva cancelada.' : 'Vaga reservada na aula!',
      };
    },
    [state.gymClasses, syncAppSettingsToCloud]
  );

  const toggleMultiGymMode = useCallback(
    (enabled: boolean) => {
      setState((prev) => {
        const nextSaaS: SaaSConfig = { ...prev.saasConfig, multiGymEnabled: enabled };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const addGymTenant = useCallback(
    (tenant: Omit<GymTenant, 'id' | 'createdAtISO'>) => {
      const created: GymTenant = {
        ...tenant,
        id: `gym-${Date.now()}`,
        createdAtISO: new Date().toISOString(),
      };
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: [...prev.saasConfig.gyms, created],
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateGymTenantStatus = useCallback(
    (gymId: string, status: GymTenant['status']) => {
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.map((g) => (g.id === gymId ? { ...g, status } : g)),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const deleteGymTenant = useCallback(
    (gymId: string) => {
      if (gymId === 'default') return;
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.filter((g) => g.id !== gymId),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateDevPixConfig = useCallback(
    (patch: Partial<PixConfig>) => {
      setState((prev) => {
        const current = prev.saasConfig.devPixConfig || {
          pixKey: '',
          merchantName: 'CROSSTRAINING SAAS',
          merchantCity: 'SAO PAULO',
        };
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          devPixConfig: { ...current, ...patch },
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateDocumentTemplates = useCallback(
    (patch: Partial<DocumentTemplatesConfig>) => {
      setState((prev) => {
        const current = prev.saasConfig.documentTemplates || DEFAULT_DOCUMENT_TEMPLATES;
        const nextTemplates: DocumentTemplatesConfig = {
          ...current,
          ...patch,
          receiptLayout: patch.receiptLayout
            ? { ...current.receiptLayout, ...patch.receiptLayout }
            : current.receiptLayout,
        };
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          documentTemplates: nextTemplates,
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateGymTenant = useCallback(
    (
      gymId: string,
      patch: Partial<
        Pick<
          GymTenant,
          | 'name'
          | 'city'
          | 'ownerUsername'
          | 'ownerPhone'
          | 'planTier'
          | 'monthlyPriceBRL'
          | 'maxStudents'
          | 'maxTrainers'
          | 'billingDay'
          | 'status'
        >
      >
    ) => {
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.map((g) => (g.id === gymId ? { ...g, ...patch } : g)),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const generateGymSaaSCharge = useCallback(
    (gymId: string, custom?: { amountBRL?: number; monthLabel?: string; dueDateISO?: string }) => {
      let createdCharge: SaaSBillingCharge | null = null;
      setState((prev) => {
        const target = prev.saasConfig.gyms.find((g) => g.id === gymId);
        if (!target) return prev;
        const now = new Date();
        const monthsPt = [
          'Janeiro',
          'Fevereiro',
          'Março',
          'Abril',
          'Maio',
          'Junho',
          'Julho',
          'Agosto',
          'Setembro',
          'Outubro',
          'Novembro',
          'Dezembro',
        ];
        const defaultLabel = `${monthsPt[now.getMonth()]}/${now.getFullYear()}`;
        const day = Math.min(28, Math.max(1, target.billingDay || 10));
        const dueDate = new Date(now.getFullYear(), now.getMonth(), day, 12, 0, 0);
        if (dueDate.getTime() < now.getTime() - 86400000) {
          dueDate.setMonth(dueDate.getMonth() + 1);
        }
        const charge: SaaSBillingCharge = {
          id: `saas-chg-${Date.now()}`,
          monthLabel: custom?.monthLabel?.trim() || defaultLabel,
          amountBRL: custom?.amountBRL != null && custom.amountBRL >= 0 ? custom.amountBRL : target.monthlyPriceBRL,
          dueDateISO: custom?.dueDateISO || dueDate.toISOString(),
          status: 'pendente',
          createdAtISO: now.toISOString(),
        };
        createdCharge = charge;
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.map((g) =>
            g.id === gymId ? { ...g, charges: [charge, ...(g.charges || [])] } : g
          ),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
      return createdCharge;
    },
    [syncAppSettingsToCloud]
  );

  const markGymSaaSChargeStatus = useCallback(
    (gymId: string, chargeId: string, status: SaaSBillingCharge['status']) => {
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.map((g) =>
            g.id === gymId
              ? {
                  ...g,
                  charges: (g.charges || []).map((c) =>
                    c.id === chargeId
                      ? {
                          ...c,
                          status,
                          paidAtISO: status === 'pago' ? new Date().toISOString() : undefined,
                        }
                      : c
                  ),
                }
              : g
          ),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const deleteGymSaaSCharge = useCallback(
    (gymId: string, chargeId: string) => {
      setState((prev) => {
        const nextSaaS: SaaSConfig = {
          ...prev.saasConfig,
          gyms: prev.saasConfig.gyms.map((g) =>
            g.id === gymId
              ? { ...g, charges: (g.charges || []).filter((c) => c.id !== chargeId) }
              : g
          ),
        };
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
          saasConfig: nextSaaS,
        });
        return { ...prev, saasConfig: nextSaaS };
      });
    },
    [syncAppSettingsToCloud]
  );

  const registerCheckIn = useCallback(
    (studentId: string, method: 'app' | 'qr' = 'app'): { ok: boolean; message: string } => {
      const student = state.students.find((s) => s.id === studentId);
      if (!student) return { ok: false, message: 'Aluno não encontrado.' };
      if (
        student.membership?.status === 'trancada' ||
        student.membership?.status === 'cancelada'
      ) {
        return {
          ok: false,
          message: 'Check-in bloqueado: matrícula trancada ou cancelada. Procure a recepção.',
        };
      }
      const todayKey = new Date().toISOString().slice(0, 10);
      const alreadyCheckedIn = (student.checkIns || []).some(
        (c) => c.dateISO.slice(0, 10) === todayKey
      );
      if (alreadyCheckedIn) {
        return { ok: true, message: 'Você já realizou check-in hoje!' };
      }
      const rec: CheckInRecord = {
        id: `chk-${Date.now()}`,
        dateISO: new Date().toISOString(),
        method,
      };
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId ? { ...s, checkIns: [rec, ...(s.checkIns || [])] } : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
      return { ok: true, message: 'Check-in registrado com sucesso! Bom treino!' };
    },
    [state.students, syncStudentToCloud]
  );

  const applyPlanToStudent = useCallback(
    (studentId: string, title: string, targets: WorkoutExerciseTarget[]) => {
      setState((prev) => {
        const nextStudents = prev.students.map((s) =>
          s.id === studentId
            ? { ...s, customWorkoutTitle: title, enabledExercises: [...targets] }
            : s
        );
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
  );

  const toggleFavorite = useCallback((exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(exerciseId)
        ? prev.favorites.filter((id) => id !== exerciseId)
        : [...prev.favorites, exerciseId],
    }));
  }, []);

  const markExerciseRecent = useCallback((exerciseId: string) => {
    setState((prev) => ({
      ...prev,
      recentExerciseIds: [
        exerciseId,
        ...prev.recentExerciseIds.filter((id) => id !== exerciseId),
      ].slice(0, 12),
    }));
  }, []);

  const updateExerciseMedia = useCallback(
    (exerciseId: string, url: string | undefined, type: 'image' | 'video' | undefined) => {
      setState((prev) => {
        const nextExercises = prev.exercises.map((ex) =>
          ex.id === exerciseId
            ? { ...ex, customMediaUrl: url, customMediaType: type }
            : ex
        );
        const target = nextExercises.find((e) => e.id === exerciseId);
        if (supabase && target) {
          supabase
            .from('exercise_overrides')
            .upsert({
              id: exerciseId,
              gym_id: getActiveGymId(),
              is_custom: Boolean(target.isCustom),
              payload: target.isCustom
                ? target
                : target.youtubeUrl
                  ? { youtubeUrl: target.youtubeUrl }
                  : null,
              custom_media_url: url || null,
              custom_media_type: type || null,
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }
        return { ...prev, exercises: nextExercises };
      });
    },
    []
  );

  const updateExerciseYoutubeUrl = useCallback(
    (exerciseId: string, youtubeUrl: string | undefined) => {
      const cleaned = youtubeUrl?.trim() || undefined;
      setState((prev) => {
        const nextExercises = prev.exercises.map((ex) =>
          ex.id === exerciseId ? { ...ex, youtubeUrl: cleaned } : ex
        );
        const target = nextExercises.find((e) => e.id === exerciseId);
        if (supabase && target) {
          supabase
            .from('exercise_overrides')
            .upsert({
              id: exerciseId,
              gym_id: getActiveGymId(),
              is_custom: Boolean(target.isCustom),
              payload: target.isCustom
                ? target
                : cleaned
                  ? { youtubeUrl: cleaned }
                  : null,
              custom_media_url: target.customMediaUrl || null,
              custom_media_type: target.customMediaType || null,
              updated_at: new Date().toISOString(),
            })
            .then(() => {});
        }
        return { ...prev, exercises: nextExercises };
      });
    },
    []
  );

  const updateTheme = useCallback(
    (patch: Partial<AppThemeConfig>) => {
      setState((prev) => {
        const nextTheme = { ...prev.theme, ...patch };
        syncAppSettingsToCloud({
          theme: nextTheme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
        });
        return { ...prev, theme: nextTheme };
      });
    },
    [syncAppSettingsToCloud]
  );

  const updateCustomAnatomy = useCallback(
    (slot: keyof CustomAnatomyModels, dataUrl: string | undefined) => {
      setState((prev) => {
        const nextTheme: AppThemeConfig = {
          ...prev.theme,
          customAnatomy: {
            ...prev.theme.customAnatomy,
            [slot]: dataUrl,
          },
        };
        syncAppSettingsToCloud({
          theme: nextTheme,
          profile: prev.profile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
        });
        return { ...prev, theme: nextTheme };
      });
    },
    [syncAppSettingsToCloud]
  );

  const resetTheme = useCallback(() => {
    setState((prev) => {
      syncAppSettingsToCloud({
        theme: DEFAULT_THEME,
        profile: prev.profile,
        membershipPlans: prev.membershipPlans,
        pixConfig: prev.pixConfig,
      });
      return { ...prev, theme: DEFAULT_THEME };
    });
  }, [syncAppSettingsToCloud]);

  const setActivePlanId = useCallback((planId: string) => {
    setState((prev) => ({ ...prev, activePlanId: planId }));
  }, []);

  const addCustomPlan = useCallback((plan: WorkoutPlan) => {
    setState((prev) => ({
      ...prev,
      plans: [plan, ...prev.plans],
      activePlanId: plan.id,
    }));
  }, []);

  const addCustomExercise = useCallback((exercise: Exercise) => {
    setState((prev) => ({
      ...prev,
      exercises: [exercise, ...prev.exercises],
    }));
    if (supabase) {
      supabase
        .from('exercise_overrides')
        .upsert({
          id: exercise.id,
          gym_id: getActiveGymId(),
          is_custom: true,
          payload: exercise,
          custom_media_url: exercise.customMediaUrl || null,
          custom_media_type: exercise.customMediaType || null,
          updated_at: new Date().toISOString(),
        })
        .then(() => {});
    }
  }, []);

  const logWorkoutSession = useCallback((session: WorkoutSession) => {
    const trainedIds = session.exercises.map((e) => e.exerciseId);
    setState((prev) => ({
      ...prev,
      sessions: [session, ...prev.sessions],
      recentExerciseIds: [
        ...trainedIds,
        ...prev.recentExerciseIds.filter((id) => !trainedIds.includes(id)),
      ].slice(0, 12),
    }));
    if (supabase) {
      supabase.from('workout_sessions').upsert(sessionToRow(session)).then(() => {});
    }
  }, []);

  const setExerciseGoal = useCallback((exerciseId: string, goalKg: number) => {
    setState((prev) => ({
      ...prev,
      exerciseGoals: { ...prev.exerciseGoals, [exerciseId]: goalKg },
    }));
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<UserProfile>) => {
      setState((prev) => {
        const nextProfile = { ...prev.profile, ...patch };
        const nextSession =
          prev.authSession?.role === 'owner' && patch.name
            ? { ...prev.authSession, displayName: patch.name.trim() }
            : prev.authSession;
        syncAppSettingsToCloud({
          theme: prev.theme,
          profile: nextProfile,
          membershipPlans: prev.membershipPlans,
          pixConfig: prev.pixConfig,
        });
        return { ...prev, profile: nextProfile, authSession: nextSession };
      });
    },
    [syncAppSettingsToCloud]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = loadInitialState();
    setState(fresh.state);
  }, []);

  // STRICT ROLE-BASED ISOLATION
  const role = state.authSession?.role || null;

  const activeTrainer = useMemo(() => {
    if (state.authSession?.role === 'trainer') {
      return (
        state.trainers.find((t) => t.id === state.authSession!.userId) || state.trainers[0]
      );
    }
    return state.trainers.find((t) => t.id === state.activeTrainerId) || state.trainers[0];
  }, [state.authSession, state.trainers, state.activeTrainerId]);

  // Visible students strictly scoped to the logged-in role!
  const visibleStudents = useMemo(() => {
    if (state.authSession?.role === 'student') {
      const me = state.students.find((s) => s.id === state.authSession!.userId);
      return me ? [me] : [];
    }
    if (state.authSession?.role === 'trainer') {
      return state.students.filter((s) => s.trainerId === state.authSession!.userId);
    }
    // owner & developer see ALL students
    return state.students;
  }, [state.authSession, state.students]);

  const activeStudent = useMemo(() => {
    if (state.authSession?.role === 'student') {
      return (
        state.students.find((s) => s.id === state.authSession!.userId) || state.students[0]
      );
    }
    const found = visibleStudents.find((s) => s.id === state.activeStudentId);
    return found || visibleStudents[0] || state.students[0];
  }, [state.authSession, visibleStudents, state.activeStudentId, state.students]);

  const activeStudentSessions = useMemo(
    () => state.sessions.filter((s) => s.studentId === activeStudent.id),
    [state.sessions, activeStudent.id]
  );

  const getMuscleRecovery = useCallback((): Record<
    MuscleGroup,
    { percent: number; hoursLeft: number }
  > => {
    const allMuscles: MuscleGroup[] = [
      'Peito',
      'Costas',
      'Ombros',
      'Bíceps',
      'Tríceps',
      'Antebraço',
      'Abdômen',
      'Pernas',
      'Glúteos',
      'Panturrilhas',
      'Cardio',
    ];
    const now = Date.now();
    const exerciseMap = new Map(state.exercises.map((e) => [e.id, e]));
    const lastWorkedHours: Partial<Record<MuscleGroup, number>> = {};

    for (const session of activeStudentSessions) {
      const hoursAgo = Math.max(
        0.5,
        (now - new Date(session.dateISO).getTime()) / (1000 * 60 * 60)
      );
      for (const logged of session.exercises) {
        const ex = exerciseMap.get(logged.exerciseId);
        if (!ex) continue;
        const muscles = [ex.primaryMuscle, ...ex.secondaryMuscles];
        for (const m of muscles) {
          if (lastWorkedHours[m] === undefined || hoursAgo < lastWorkedHours[m]!) {
            lastWorkedHours[m] = hoursAgo;
          }
        }
      }
    }

    const result = {} as Record<MuscleGroup, { percent: number; hoursLeft: number }>;
    for (const m of allMuscles) {
      const hoursAgo = lastWorkedHours[m];
      if (hoursAgo === undefined) {
        result[m] = { percent: 100, hoursLeft: 0 };
      } else {
        const fullRecoveryHours =
          m === 'Pernas' || m === 'Costas' || m === 'Peito' || m === 'Glúteos' ? 72 : 48;
        const pct = Math.min(100, Math.round((hoursAgo / fullRecoveryHours) * 100));
        const hoursLeft = Math.max(0, Math.ceil(fullRecoveryHours - hoursAgo));
        result[m] = { percent: pct, hoursLeft };
      }
    }
    return result;
  }, [state.exercises, activeStudentSessions]);

  const getBest1RM = useCallback(
    (exerciseId: string): number => {
      let best = 0;
      for (const s of activeStudentSessions) {
        for (const ex of s.exercises) {
          if (ex.exerciseId === exerciseId) {
            for (const set of ex.sets) {
              if (set.completed && set.estimated1RM > best) {
                best = set.estimated1RM;
              }
            }
          }
        }
      }
      return best;
    },
    [activeStudentSessions]
  );

  const getExerciseHistory = useCallback(
    (
      exerciseId: string
    ): {
      dateISO: string;
      best1RM: number;
      maxWeight: number;
      sets: LoggedSet[];
      note?: string;
    }[] => {
      const entries: {
        dateISO: string;
        best1RM: number;
        maxWeight: number;
        sets: LoggedSet[];
        note?: string;
      }[] = [];

      for (const s of activeStudentSessions) {
        const match = s.exercises.find((e) => e.exerciseId === exerciseId);
        if (!match) continue;
        const doneSets = match.sets.filter((st) => st.completed);
        if (doneSets.length === 0) continue;
        entries.push({
          dateISO: s.dateISO,
          best1RM: Math.max(...doneSets.map((st) => st.estimated1RM)),
          maxWeight: Math.max(...doneSets.map((st) => st.weightKg)),
          sets: doneSets,
          note: match.note,
        });
      }
      return entries;
    },
    [activeStudentSessions]
  );

  // Check if currently authenticated user must change their temporary/default password
  const mustChangeCurrentPassword = useMemo(() => {
    if (!state.authSession) return false;
    if (state.authSession.role === 'student') {
      const st = state.students.find((s) => s.id === state.authSession!.userId);
      return Boolean(st?.mustChangePassword);
    }
    if (state.authSession.role === 'trainer') {
      const tr = state.trainers.find((t) => t.id === state.authSession!.userId);
      return Boolean(tr?.mustChangePassword);
    }
    if (state.authSession.role === 'owner') {
      const ow = (state.saasConfig.owners || []).find((o) => o.id === state.authSession!.userId);
      return Boolean(ow?.mustChangePassword);
    }
    return false;
  }, [state.authSession, state.students, state.trainers, state.saasConfig.owners]);

  const activePlan =
    state.plans.find((p) => p.id === state.activePlanId) || state.plans[0];

  const activeGymQuota: GymQuotaInfo = useMemo(() => {
    const activeId = getActiveGymId();
    const matchedGym =
      state.saasConfig.gyms.find(
        (g) => g.id === activeId || (activeId === 'gym-default' && g.id === 'default')
      ) || state.saasConfig.gyms[0];
    const maxStudents = matchedGym?.maxStudents || 400;
    const maxTrainers = matchedGym?.maxTrainers || 20;
    const currentStudents = state.students.length;
    const currentTrainers = state.trainers.length;
    return {
      gymId: matchedGym?.id || 'default',
      gymName: matchedGym?.name || state.profile.gymName,
      status: matchedGym?.status || 'ativa',
      maxStudents,
      currentStudents,
      studentLimitReached: currentStudents >= maxStudents,
      maxTrainers,
      currentTrainers,
      trainerLimitReached: currentTrainers >= maxTrainers,
    };
  }, [state.saasConfig.gyms, state.students.length, state.trainers.length, state.profile.gymName]);

  return {
    ...state,
    role,
    cloudStatus,
    pendingUpdate,
    applyPendingUpdates,
    activeGymQuota,
    activeTrainer,
    visibleStudents,
    activeStudent,
    activeStudentSessions,
    activePlan,
    mustChangeCurrentPassword,
    importBanner,
    dismissImportBanner,
    login,
    logout,
    resetStudentPassword,
    resetTrainerPassword,
    completeFirstLoginPasswordChange,
    updateDevCredentials,
    updateOwnerCredentials,
    owners: getEffectiveOwners(state),
    currentOwner: (() => {
      const list = getEffectiveOwners(state);
      if (state.authSession?.role === 'owner') {
        return list.find((o) => o.id === state.authSession?.userId) || list[0];
      }
      return list[0];
    })(),
    addOwner,
    updateOwner,
    resetOwnerPassword,
    deleteOwner,
    setActiveTrainerId,
    addTrainer,
    updateTrainer,
    deleteTrainer,
    verifyOperatorPassword,
    auditLogs: state.saasConfig.auditLogs || [],
    setActiveStudentId,
    addStudent,
    assignStudentTrainer,
    deleteStudent,
    updateStudent,
    updateMembershipPlan,
    enrollOrChangeStudentPlan,
    markChargePaid,
    generateNextStudentCharge,
    updateStudentMembershipSettings,
    updatePixConfig,
    selectStudentSplit,
    addStudentSplit,
    deleteStudentSplit,
    updateStudentWeeklySchedule,
    clearStudentWorkouts,
    removeExerciseFromSplit,
    applyPresetSplitsToStudent,
    applyGeneratedPlanToStudent,
    addBodyAssessment,
    deleteBodyAssessment,
    saveStudentAnamnesis,
    addGymClass,
    deleteGymClass,
    toggleStudentClassBooking,
    toggleMultiGymMode,
    addGymTenant,
    updateGymTenant,
    updateGymTenantStatus,
    deleteGymTenant,
    updateDevPixConfig,
    updateDocumentTemplates,
    generateGymSaaSCharge,
    markGymSaaSChargeStatus,
    deleteGymSaaSCharge,
    registerCheckIn,
    updateStudentAvatar,
    updateTheme,
    updateCustomAnatomy,
    resetTheme,
    updateStudentWorkoutTitle,
    updateStudentGender,
    logBodyWeight,
    addInjury,
    toggleInjuryActive,
    toggleStudentExercise,
    updateStudentExerciseTarget,
    applyPlanToStudent,
    toggleFavorite,
    markExerciseRecent,
    updateExerciseMedia,
    updateExerciseYoutubeUrl,
    setActivePlanId,
    addCustomPlan,
    addCustomExercise,
    logWorkoutSession,
    setExerciseGoal,
    updateProfile,
    resetDemoData,
    getMuscleRecovery,
    getBest1RM,
    getExerciseHistory,
  };
}

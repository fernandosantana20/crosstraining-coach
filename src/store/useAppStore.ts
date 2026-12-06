import { useState, useEffect, useCallback } from 'react';
import {
  AppRole,
  AppThemeConfig,
  CustomAnatomyModels,
  Exercise,
  InjuryRecord,
  LoggedSet,
  MuscleGroup,
  Student,
  TrainerAccount,
  UserProfile,
  WorkoutExerciseTarget,
  WorkoutPlan,
  WorkoutSession,
} from '../types';
import { INITIAL_EXERCISES } from '../data/exercises';
import { INITIAL_PLANS, INITIAL_SESSIONS } from '../data/plans';
import { parseSharedStudentFromUrl } from '../utils/shareWorkout';
import { isCloudEnabled, supabase } from '../lib/supabase';

const STORAGE_KEY = 'crosstraining_coach_v4_3d';

export type CloudStatus = 'local' | 'connecting' | 'synced' | 'error';

const daysAgoISO = (d: number) => {
  const date = new Date();
  date.setDate(date.getDate() - d);
  return date.toISOString();
};

const INITIAL_STUDENTS: Student[] = [
  {
    id: 'student-1',
    name: 'Lucas Silva',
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
  },
  {
    id: 'student-2',
    name: 'Mariana Costa',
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
  },
  {
    id: 'student-3',
    name: 'Roberto Lima',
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
  },
];

// Helpers to map between App models and Supabase snake_case rows
function studentToRow(s: Student) {
  return {
    id: s.id,
    name: s.name,
    gender: s.gender,
    goal: s.goal,
    level: s.level,
    notes: s.notes,
    body_weight_kg: s.bodyWeightKg,
    custom_workout_title: s.customWorkoutTitle,
    enabled_exercises: s.enabledExercises,
    weight_history: s.weightHistory,
    injuries: s.injuries,
    updated_at: new Date().toISOString(),
  };
}

function rowToStudent(row: Record<string, unknown>): Student {
  return {
    id: String(row.id),
    name: String(row.name || 'Aluno'),
    gender: row.gender === 'female' ? 'female' : 'male',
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
  };
}

function sessionToRow(s: WorkoutSession) {
  return {
    id: s.id,
    student_id: s.studentId,
    date_iso: s.dateISO,
    plan_name: s.planName,
    day_title: s.dayTitle,
    duration_seconds: s.durationSeconds,
    total_volume_kg: s.totalVolumeKg,
    exercises: s.exercises,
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
  };
}

const DEFAULT_TRAINERS: TrainerAccount[] = [
  {
    id: 'trainer-1',
    name: 'Treinador Fernando',
    specialty: 'Hipertrofia & Biomecânica',
    cref: 'CREF 000000-G/SP',
  },
];

const DEFAULT_THEME: AppThemeConfig = {
  appName: 'CrossTraining Coach',
  appLogoUrl: undefined,
  accentColor: '#FF6B00',
  backgroundColor: '#000000',
  surfaceColor: '#0A0A0A',
  fontFamily: 'Inter',
  layoutDensity: 'normal',
  cardRadius: 'rounded',
  customAnatomy: {},
};

interface PersistedState {
  role: AppRole;
  devPin: string;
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
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Treinador Fernando',
  gymName: 'CrossTraining Academia',
  goal: 'Hipertrofia',
  bodyWeightKg: 78,
  weeklyGoalDays: 5,
};

function loadInitialState(): { state: PersistedState; importedBanner: string | null } {
  let base: PersistedState = {
    role: 'owner',
    devPin: '2026',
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
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const defaultGenderById = new Map(INITIAL_STUDENTS.map((st) => [st.id, st.gender]));
      const students = (parsed.students?.length ? parsed.students : INITIAL_STUDENTS).map(
        (s) => ({
          ...s,
          gender: s.gender || defaultGenderById.get(s.id) || 'male',
          weightHistory: s.weightHistory?.length
            ? s.weightHistory
            : [{ dateISO: new Date().toISOString(), weightKg: s.bodyWeightKg }],
          injuries: s.injuries || [],
        })
      );
      base = {
        ...base,
        ...parsed,
        devPin: parsed.devPin || '2026',
        trainers: parsed.trainers?.length ? parsed.trainers : DEFAULT_TRAINERS,
        activeTrainerId: parsed.activeTrainerId || (parsed.trainers?.[0]?.id ?? DEFAULT_TRAINERS[0].id),
        theme: { ...DEFAULT_THEME, ...(parsed.theme || {}), customAnatomy: { ...(parsed.theme?.customAnatomy || {}) } },
        students,
        activeStudentId: parsed.activeStudentId || students[0].id,
        exercises: parsed.exercises?.length ? parsed.exercises : INITIAL_EXERCISES,
        plans: parsed.plans?.length ? parsed.plans : INITIAL_PLANS,
        recentExerciseIds: parsed.recentExerciseIds || base.recentExerciseIds,
      };
    }
  } catch {
    // ignore storage errors
  }

  const shared = parseSharedStudentFromUrl();
  let importedBanner: string | null = null;
  if (shared) {
    const existingIdx = base.students.findIndex(
      (s) => s.name.toLowerCase() === shared.studentData.name.toLowerCase()
    );
    let targetId: string;
    if (existingIdx >= 0) {
      targetId = base.students[existingIdx].id;
      base.students = base.students.map((s, idx) =>
        idx === existingIdx ? { ...s, ...shared.studentData } : s
      );
    } else {
      targetId = `shared-${Date.now()}`;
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
    base.role = 'student';
    base.profile = { ...base.profile, gymName: shared.gym };
    importedBanner = `Treino de ${shared.studentData.name} atualizado por ${shared.trainer}!`;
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

  // Persist locally on every change (offline-first)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply live theme CSS variables (colors, font) immediately
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-accent', state.theme.accentColor || '#FF6B00');
    root.style.setProperty('--brand-bg', state.theme.backgroundColor || '#000000');
    root.style.setProperty('--brand-surface', state.theme.surfaceColor || '#0A0A0A');
    root.style.setProperty(
      '--font-sans',
      `'${state.theme.fontFamily || 'Inter'}', -apple-system, BlinkMacSystemFont, sans-serif`
    );
  }, [state.theme]);

  // Background helper to sync a student record to Supabase
  const syncStudentToCloud = useCallback((student: Student) => {
    if (!supabase) return;
    supabase.from('students').upsert(studentToRow(student)).then(({ error }) => {
      if (error) setCloudStatus('error');
      else setCloudStatus('synced');
    });
  }, []);

  // Supabase Initial Load + Realtime Subscription (Trainer <-> Student live sync!)
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    let cancelled = false;

    async function hydrateFromCloud() {
      try {
        setCloudStatus('connecting');
        const [studentsRes, sessionsRes, overridesRes] = await Promise.all([
          sb.from('students').select('*').order('updated_at', { ascending: false }),
          sb.from('workout_sessions').select('*').order('date_iso', { ascending: false }),
          sb.from('exercise_overrides').select('*'),
        ]);

        if (cancelled) return;

        if (studentsRes.error) {
          setCloudStatus('error');
          return;
        }

        let cloudStudents = (studentsRes.data || []).map((r) =>
          rowToStudent(r as Record<string, unknown>)
        );

        // If database is brand new, seed our initial students + sessions cleanly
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
          // Merge built-in exercises + cloud media overrides + cloud custom exercises
          const overrideMap = new Map(overrides.map((o) => [o.id, o]));
          const mergedBuiltIn = INITIAL_EXERCISES.map((ex) => {
            const ov = overrideMap.get(ex.id);
            if (!ov) return ex;
            return {
              ...ex,
              customMediaUrl: ov.custom_media_url || ex.customMediaUrl,
              customMediaType: ov.custom_media_type || ex.customMediaType,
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
          return {
            ...prev,
            students: cloudStudents,
            activeStudentId: activeStillExists ? prev.activeStudentId : cloudStudents[0].id,
            sessions: cloudSessions.length ? cloudSessions : prev.sessions,
            exercises: [...customFromCloud, ...mergedBuiltIn],
          };
        });

        setCloudStatus('synced');
      } catch {
        if (!cancelled) setCloudStatus('error');
      }
    }

    hydrateFromCloud();

    // Realtime channel: updates instantly on student's phone when trainer edits!
    const channel = sb
      .channel('crosstraining-live-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'students' },
        (payload) => {
          if (payload.eventType === 'DELETE' && payload.old?.id) {
            setState((prev) => {
              const remaining = prev.students.filter((s) => s.id !== String(payload.old.id));
              if (!remaining.length) return prev;
              return {
                ...prev,
                students: remaining,
                activeStudentId:
                  prev.activeStudentId === String(payload.old.id)
                    ? remaining[0].id
                    : prev.activeStudentId,
              };
            });
          } else if (payload.new) {
            const updated = rowToStudent(payload.new as Record<string, unknown>);
            setState((prev) => {
              const exists = prev.students.some((s) => s.id === updated.id);
              return {
                ...prev,
                students: exists
                  ? prev.students.map((s) => (s.id === updated.id ? updated : s))
                  : [updated, ...prev.students],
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
      .subscribe();

    return () => {
      cancelled = true;
      sb.removeChannel(channel);
    };
  }, []);

  const dismissImportBanner = useCallback(() => setImportBanner(null), []);

  const setRole = useCallback((role: AppRole) => {
    setState((prev) => ({ ...prev, role }));
  }, []);

  const updateDevPin = useCallback((pin: string) => {
    const clean = pin.trim();
    if (clean.length >= 4) {
      setState((prev) => ({ ...prev, devPin: clean }));
    }
  }, []);

  const setActiveStudentId = useCallback((studentId: string) => {
    setState((prev) => ({ ...prev, activeStudentId: studentId }));
  }, []);

  const setActiveTrainerId = useCallback((trainerId: string) => {
    setState((prev) => ({ ...prev, activeTrainerId: trainerId }));
  }, []);

  const addTrainer = useCallback((trainer: Omit<TrainerAccount, 'id'>) => {
    const created: TrainerAccount = { ...trainer, id: `trainer-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      trainers: [created, ...prev.trainers],
      activeTrainerId: created.id,
      profile: { ...prev.profile, name: created.name },
    }));
  }, []);

  const updateTrainer = useCallback((trainerId: string, patch: Partial<TrainerAccount>) => {
    setState((prev) => {
      const nextTrainers = prev.trainers.map((t) =>
        t.id === trainerId ? { ...t, ...patch } : t
      );
      const isAct = prev.activeTrainerId === trainerId;
      return {
        ...prev,
        trainers: nextTrainers,
        profile: isAct && patch.name ? { ...prev.profile, name: patch.name } : prev.profile,
      };
    });
  }, []);

  const deleteTrainer = useCallback((trainerId: string) => {
    setState((prev) => {
      if (prev.trainers.length <= 1) return prev;
      const remaining = prev.trainers.filter((t) => t.id !== trainerId);
      return {
        ...prev,
        trainers: remaining,
        activeTrainerId:
          prev.activeTrainerId === trainerId ? remaining[0].id : prev.activeTrainerId,
      };
    });
  }, []);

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

  const updateTheme = useCallback((patch: Partial<AppThemeConfig>) => {
    setState((prev) => ({
      ...prev,
      theme: { ...prev.theme, ...patch },
    }));
  }, []);

  const updateCustomAnatomy = useCallback(
    (slot: keyof CustomAnatomyModels, dataUrl: string | undefined) => {
      setState((prev) => ({
        ...prev,
        theme: {
          ...prev.theme,
          customAnatomy: {
            ...prev.theme.customAnatomy,
            [slot]: dataUrl,
          },
        },
      }));
    },
    []
  );

  const resetTheme = useCallback(() => {
    setState((prev) => ({ ...prev, theme: DEFAULT_THEME }));
  }, []);

  const addStudent = useCallback(
    (
      student: Omit<
        Student,
        'id' | 'enabledExercises' | 'customWorkoutTitle' | 'weightHistory' | 'injuries'
      >
    ) => {
      const newStudent: Student = {
        ...student,
        id: `student-${Date.now()}`,
        customWorkoutTitle: `Treino Personalizado — ${student.name.split(' ')[0]}`,
        weightHistory: [{ dateISO: new Date().toISOString(), weightKg: student.bodyWeightKg }],
        injuries: [],
        enabledExercises: [],
      };
      setState((prev) => ({
        ...prev,
        students: [newStudent, ...prev.students],
        activeStudentId: newStudent.id,
      }));
      syncStudentToCloud(newStudent);
    },
    [syncStudentToCloud]
  );

  const deleteStudent = useCallback((studentId: string) => {
    setState((prev) => {
      if (prev.students.length <= 1) return prev;
      const remaining = prev.students.filter((s) => s.id !== studentId);
      return {
        ...prev,
        students: remaining,
        activeStudentId:
          prev.activeStudentId === studentId ? remaining[0].id : prev.activeStudentId,
      };
    });
    if (supabase) {
      supabase.from('students').delete().eq('id', studentId).then(() => {});
    }
  }, []);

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
          return {
            ...s,
            enabledExercises: exists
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
                ],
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
          return {
            ...s,
            enabledExercises: s.enabledExercises.map((item) =>
              item.exerciseId === exerciseId ? { ...item, ...patch } : item
            ),
          };
        });
        const updated = nextStudents.find((s) => s.id === studentId);
        if (updated) syncStudentToCloud(updated);
        return { ...prev, students: nextStudents };
      });
    },
    [syncStudentToCloud]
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
              is_custom: Boolean(target.isCustom),
              payload: target.isCustom ? target : null,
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

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = loadInitialState();
    setState(fresh.state);
  }, []);

  const activeTrainer =
    state.trainers.find((t) => t.id === state.activeTrainerId) || state.trainers[0];

  const activeStudent =
    state.students.find((s) => s.id === state.activeStudentId) || state.students[0];

  const activeStudentSessions = state.sessions.filter(
    (s) => s.studentId === activeStudent.id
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

  const activePlan =
    state.plans.find((p) => p.id === state.activePlanId) || state.plans[0];

  return {
    ...state,
    cloudStatus,
    activeTrainer,
    activeStudent,
    activeStudentSessions,
    activePlan,
    importBanner,
    dismissImportBanner,
    setRole,
    updateDevPin,
    setActiveTrainerId,
    addTrainer,
    updateTrainer,
    deleteTrainer,
    setActiveStudentId,
    addStudent,
    deleteStudent,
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

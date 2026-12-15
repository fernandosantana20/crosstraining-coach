import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Play,
  Dumbbell,
  Search,
  Check,
  X,
  SlidersHorizontal,
  Eye,
  Trash2,
  Users,
  Sparkles,
  QrCode,
  Pencil,
  HeartPulse,
  Clock,
  Calendar,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';
import {
  AnamnesisRecord,
  Exercise,
  MuscleGroup,
  Student,
  StudentWorkoutSplit,
  WeekdayKey,
  WeeklySchedule,
  WorkoutDay,
  WorkoutExerciseTarget,
  WorkoutPlan,
  WorkoutSession,
} from '../types';
import { MUSCLE_GROUPS } from '../data/exercises';
import { NATIONAL_GYM_PRESETS, NationalPresetLetter } from '../data/nationalPresets';
import { EditStudentModal } from './EditUserModal';
import { AnamnesisModal } from './AnamnesisModal';
import { AiWorkoutModal } from './AiWorkoutModal';
import { AddressWithCepField } from './AddressWithCepField';
import { formatCPF, isCompleteCPF, findBySameCPF } from '../utils/cpf';

interface TrainerTabProps {
  students: Student[];
  activeStudent: Student | null;
  currentTrainerId: string;
  /** When logged in as a Hybrid Owner+Trainer, enables "Meus Alunos | Todos da Academia" filter */
  hybridTrainerId?: string;
  trainerLabel: string;
  exercises: Exercise[];
  plans: WorkoutPlan[];
  studentSessions?: WorkoutSession[];
  onSelectStudent: (id: string) => void;
  onAddStudent: (
    s: Omit<
      Student,
      'id' | 'enabledExercises' | 'customWorkoutTitle' | 'weightHistory' | 'injuries'
    >
  ) => void;
  onDeleteStudent: (id: string) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onSaveAnamnesis?: (studentId: string, record: Omit<AnamnesisRecord, 'updatedAtISO'>) => void;
  onShareStudent: (student: Student) => void;
  onUpdateWorkoutTitle: (studentId: string, title: string) => void;
  onUpdateStudentGender: (studentId: string, gender: Student['gender']) => void;
  onToggleExercise: (studentId: string, exercise: Exercise) => void;
  onUpdateExerciseTarget: (
    studentId: string,
    exerciseId: string,
    patch: Partial<WorkoutExerciseTarget>
  ) => void;
  onSelectSplit?: (studentId: string, splitId: string) => void;
  onAddSplit?: (studentId: string, title: string) => void;
  onDeleteSplit?: (studentId: string, splitId: string) => void;
  onUpdateWeeklySchedule?: (studentId: string, schedule: WeeklySchedule) => void;
  onClearWorkouts?: (studentId: string) => void;
  onRemoveExerciseFromSplit?: (studentId: string, splitId: string, exerciseId: string) => void;
  onApplyPresetSplits?: (
    studentId: string,
    presetKey: NationalPresetLetter | 'ABC'
  ) => void;
  onApplyGeneratedPlan?: (
    studentId: string,
    splits: StudentWorkoutSplit[],
    weeklySchedule: WeeklySchedule
  ) => void;
  onApplyPresetToStudent: (
    studentId: string,
    title: string,
    targets: WorkoutExerciseTarget[]
  ) => void;
  onStartStudentWorkout: (student: Student, day: WorkoutDay) => void;
  onInspectExercise: (ex: Exercise) => void;
}

export const TrainerTab: React.FC<TrainerTabProps> = ({
  students,
  activeStudent,
  currentTrainerId,
  hybridTrainerId,
  trainerLabel,
  exercises,
  plans,
  studentSessions = [],
  onSelectStudent,
  onAddStudent,
  onDeleteStudent,
  onUpdateStudent,
  onSaveAnamnesis,
  onShareStudent,
  onUpdateWorkoutTitle,
  onUpdateStudentGender,
  onToggleExercise,
  onUpdateExerciseTarget,
  onSelectSplit,
  onAddSplit,
  onDeleteSplit,
  onUpdateWeeklySchedule,
  onClearWorkouts,
  onRemoveExerciseFromSplit,
  onApplyPresetSplits,
  onApplyGeneratedPlan,
  onApplyPresetToStudent,
  onStartStudentWorkout,
  onInspectExercise,
}) => {
  const [showNewStudent, setShowNewStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [showAnamnesis, setShowAnamnesis] = useState(false);
  const [showAiGenerator, setShowAiGenerator] = useState(false);
  const [trainerSection, setTrainerSection] = useState<'ficha' | 'ciclo' | 'feedbacks'>('ficha');
  const [hybridScope, setHybridScope] = useState<'all' | 'mine'>('all');

  const displayedStudents = useMemo(() => {
    if (hybridTrainerId && hybridScope === 'mine') {
      return students.filter((s) => s.trainerId === hybridTrainerId);
    }
    return students;
  }, [students, hybridTrainerId, hybridScope]);

  const myHybridCount = useMemo(
    () => (hybridTrainerId ? students.filter((s) => s.trainerId === hybridTrainerId).length : 0),
    [students, hybridTrainerId]
  );
  const [showNewSplit, setShowNewSplit] = useState(false);
  const [newSplitTitle, setNewSplitTitle] = useState('');
  const [showFullWorkoutOverview, setShowFullWorkoutOverview] = useState(false);
  const [showWeeklyCycle, setShowWeeklyCycle] = useState(false);
  const [previewPresetLetter, setPreviewPresetLetter] = useState<NationalPresetLetter | null>(null);
  const [presetAppliedMsg, setPresetAppliedMsg] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const WEEKDAYS: { key: WeekdayKey; short: string; label: string }[] = [
    { key: 'mon', short: 'Seg', label: 'Segunda' },
    { key: 'tue', short: 'Ter', label: 'Terça' },
    { key: 'wed', short: 'Qua', label: 'Quarta' },
    { key: 'thu', short: 'Qui', label: 'Quinta' },
    { key: 'fri', short: 'Sex', label: 'Sexta' },
    { key: 'sat', short: 'Sáb', label: 'Sábado' },
    { key: 'sun', short: 'Dom', label: 'Domingo' },
  ];
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<'Todos' | MuscleGroup>('Todos');

  // New student form state
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('123456');
  const [newCpf, setNewCpf] = useState('');
  const [newBirthDate, setNewBirthDate] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newCpfError, setNewCpfError] = useState<string | null>(null);
  const [duplicateStudent, setDuplicateStudent] = useState<Student | null>(null);
  const [newGender, setNewGender] = useState<Student['gender']>('male');
  const [newGoal, setNewGoal] = useState<Student['goal']>('Hipertrofia');
  const [newLevel, setNewLevel] = useState<Student['level']>('Iniciante');
  const [newWeight, setNewWeight] = useState('72');
  const [newNotes, setNewNotes] = useState('');

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  const enabledIds = useMemo(
    () => new Set((activeStudent?.enabledExercises || []).map((e) => e.exerciseId)),
    [activeStudent]
  );

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (muscleFilter !== 'Todos' && ex.primaryMuscle !== muscleFilter) return false;
      if (q) {
        const hay = `${ex.name} ${ex.equipment} ${ex.primaryMuscle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exercises, search, muscleFilter]);

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    if (!isCompleteCPF(newCpf)) {
      setNewCpfError('CPF obrigatório (informe os 11 dígitos).');
      setDuplicateStudent(null);
      return;
    }
    const dup = findBySameCPF(students, newCpf);
    if (dup) {
      setNewCpfError(
        `CPF já cadastrado para o aluno ${dup.name}. Não é permitido duplicar cadastro de aluno — atualize os dados existentes.`
      );
      setDuplicateStudent(dup);
      return;
    }
    setNewCpfError(null);
    setDuplicateStudent(null);
    const autoUser =
      newUsername.trim().toLowerCase() ||
      newName
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 14);
    onAddStudent({
      name: newName.trim(),
      username: autoUser || `aluno${Date.now().toString().slice(-4)}`,
      password: newPassword.trim() || '123456',
      cpf: formatCPF(newCpf),
      birthDate: newBirthDate || undefined,
      address: newAddress.trim() || undefined,
      trainerId: currentTrainerId,
      gender: newGender,
      goal: newGoal,
      level: newLevel,
      bodyWeightKg: Math.max(30, parseFloat(newWeight) || 70),
      notes: newNotes.trim(),
    });
    setNewName('');
    setNewUsername('');
    setNewPassword('123456');
    setNewCpf('');
    setNewBirthDate('');
    setNewAddress('');
    setNewNotes('');
    setShowNewStudent(false);
  };

  const handleStartNow = () => {
    if (!activeStudent || activeStudent.enabledExercises.length === 0) return;
    const muscles = Array.from(
      new Set(
        activeStudent.enabledExercises
          .map((t) => exerciseMap.get(t.exerciseId)?.primaryMuscle)
          .filter((m): m is MuscleGroup => Boolean(m))
      )
    );
    const day: WorkoutDay = {
      id: `student-day-${activeStudent.id}`,
      label: 'Treino do Dia',
      title: activeStudent.customWorkoutTitle || `Treino de ${activeStudent.name}`,
      focusMuscles: muscles,
      estimatedMinutes: Math.max(20, activeStudent.enabledExercises.length * 8),
      exercises: activeStudent.enabledExercises,
    };
    onStartStudentWorkout(activeStudent, day);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-orange-500" />
            Painel do Treinador
          </h1>
          <p className="text-xs text-neutral-400">
            {trainerLabel} • {students.length} aluno(s) sob sua responsabilidade
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewStudent(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-extrabold transition-all active:scale-95"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Aluno
        </button>
      </div>

      {students.length === 0 || !activeStudent ? (
        <div className="p-6 rounded-3xl bg-neutral-950 border border-dashed border-neutral-800 text-center space-y-3">
          <p className="text-sm font-bold text-white">Nenhum aluno direcionado a você ainda</p>
          <p className="text-xs text-neutral-400">
            Cadastre seu primeiro aluno para montar o treino personalizado e gerar o acesso dele.
          </p>
          <button
            type="button"
            onClick={() => setShowNewStudent(true)}
            className="px-4 py-2.5 rounded-xl bg-orange-500 text-black text-xs font-black"
          >
            + Cadastrar Meu Primeiro Aluno
          </button>
        </div>
      ) : (
        <>
      {/* Student Selector Strip ("Quem vai treinar agora?") */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Quem vai treinar agora?
          </span>
          {hybridTrainerId && (
            <div className="inline-flex p-0.5 rounded-xl bg-neutral-950 border border-neutral-800">
              <button
                type="button"
                onClick={() => setHybridScope('mine')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-colors ${
                  hybridScope === 'mine' ? 'bg-orange-500 text-black' : 'text-neutral-400'
                }`}
              >
                Meus Alunos ({myHybridCount})
              </button>
              <button
                type="button"
                onClick={() => setHybridScope('all')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition-colors ${
                  hybridScope === 'all' ? 'bg-orange-500 text-black' : 'text-neutral-400'
                }`}
              >
                Todos ({students.length})
              </button>
            </div>
          )}
        </div>
        <div className="flex items-stretch gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {displayedStudents.length === 0 ? (
            <div className="w-full p-3 rounded-2xl bg-neutral-950 border border-dashed border-neutral-800 text-[11px] text-neutral-400 text-center">
              Nenhum aluno vinculado diretamente a você ainda. Vincule alunos a você em Gestão → Equipe ou clique em "Todos".
            </div>
          ) : (
          displayedStudents.map((st) => {
            const isActive = st.id === activeStudent.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => onSelectStudent(st.id)}
                className={`shrink-0 w-40 text-left p-3 rounded-2xl border transition-all active:scale-[0.98] ${
                  isActive
                    ? 'bg-orange-500 text-black border-orange-400 shadow-lg shadow-orange-500/20'
                    : 'bg-neutral-950 text-white border-neutral-800 hover:border-orange-500/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs font-black ${
                      isActive
                        ? 'bg-black text-orange-500'
                        : 'bg-neutral-900 text-orange-500 border border-neutral-800'
                    }`}
                  >
                    {st.avatarUrl ? (
                      <img src={st.avatarUrl} alt={st.name} className="w-full h-full object-cover" />
                    ) : (
                      st.name.charAt(0).toUpperCase()
                    )}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-black/15 text-black'
                        : 'bg-neutral-900 text-neutral-400'
                    }`}
                  >
                    {st.enabledExercises.length} exerc.
                  </span>
                </div>
                <p className="text-sm font-black truncate mt-2">{st.name}</p>
                <p
                  className={`text-[11px] font-medium truncate ${
                    isActive ? 'text-black/75' : 'text-neutral-400'
                  }`}
                >
                  {st.goal} • {st.level}
                </p>
              </button>
            );
          })
          )}
        </div>
      </div>

      {/* Selected Student Command Card */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-orange-500/15 text-orange-400 border border-orange-500/30">
                Selecionado
              </span>
              <span className="text-[11px] text-neutral-400">
                {activeStudent.level} • {activeStudent.bodyWeightKg} kg
              </span>
              <button
                type="button"
                onClick={() =>
                  onUpdateStudentGender(
                    activeStudent.id,
                    activeStudent.gender === 'male' ? 'female' : 'male'
                  )
                }
                className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-neutral-900 border border-neutral-800 text-white hover:border-orange-500 transition-colors"
                title="Alternar modelo anatômico do aluno"
              >
                {activeStudent.gender === 'male' ? 'Masc.' : 'Fem.'}
              </button>
            </div>
            <h2 className="text-lg font-black text-white mt-1">{activeStudent.name}</h2>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {onSaveAnamnesis && (
              <button
                type="button"
                onClick={() => setShowAnamnesis(true)}
                className={`p-2 rounded-xl transition-colors ${
                  activeStudent.anamnesis?.acceptedTerms
                    ? 'bg-orange-500/15 text-orange-400 border border-orange-500/40'
                    : 'bg-neutral-900 text-neutral-300 hover:text-orange-400'
                }`}
                title={
                  activeStudent.anamnesis?.acceptedTerms
                    ? 'Ver Anamnese / PAR-Q'
                    : 'Preencher Anamnese / PAR-Q'
                }
                aria-label="Anamnese e PAR-Q"
              >
                <HeartPulse className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditingStudent(activeStudent)}
              className="p-2 rounded-xl bg-neutral-900 text-neutral-300 hover:text-orange-400 transition-colors"
              title="Editar dados do aluno"
            >
              <Pencil className="w-4 h-4" />
            </button>
            {students.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteStudent(activeStudent.id)}
                className="p-2 rounded-xl bg-neutral-900 text-neutral-500 hover:text-orange-500 transition-colors"
                title="Remover aluno"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Automatic 45-Day Workout Renewal Alert + PAR-Q Status Strip */}
        {(() => {
          const updatedAt = activeStudent.workoutUpdatedAtISO;
          const daysSince = updatedAt
            ? Math.floor((Date.now() - new Date(updatedAt).getTime()) / 86400000)
            : null;
          const needsRenewal = daysSince !== null && daysSince >= 45;
          const parqRisk =
            activeStudent.anamnesis &&
            (activeStudent.anamnesis.hasHeartCondition ||
              activeStudent.anamnesis.hasChestPain ||
              activeStudent.anamnesis.hasHypertension ||
              activeStudent.anamnesis.hasJointIssue ||
              activeStudent.anamnesis.hasRecentSurgery);
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {needsRenewal ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-[10px] font-black">
                  <Clock className="w-3 h-3 text-red-400" />
                  Renovar ficha! Última atualização há {daysSince} dias
                </span>
              ) : daysSince !== null ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black border border-neutral-800 text-neutral-400 text-[10px] font-bold">
                  <Clock className="w-3 h-3 text-orange-500" />
                  Ficha atualizada {daysSince === 0 ? 'hoje' : `há ${daysSince} dia(s)`}
                </span>
              ) : null}
              {parqRisk ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-[10px] font-black">
                  <HeartPulse className="w-3 h-3 text-red-400" />
                  PAR-Q: Atenção Médica
                </span>
              ) : activeStudent.anamnesis?.acceptedTerms ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-300 text-[10px] font-bold">
                  <HeartPulse className="w-3 h-3 text-orange-400" />
                  PAR-Q OK
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black border border-neutral-800 text-neutral-500 text-[10px] font-bold">
                  PAR-Q pendente
                </span>
              )}
            </div>
          );
        })()}

        {activeStudent.notes && (
          <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-300">
            <span className="font-bold text-orange-400">Obs. do Aluno: </span>
            {activeStudent.notes}
          </div>
        )}

        {/* Intuitive 3-Tab Sub-Menu for this Student */}
        {(() => {
          const fbCount = studentSessions.filter(
            (s) => s.rpe !== undefined || s.feeling || s.feedbackNote
          ).length;
          return (
            <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-black border border-neutral-800">
              <button
                type="button"
                onClick={() => setTrainerSection('ficha')}
                className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  trainerSection === 'ficha'
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Dumbbell className="w-3.5 h-3.5 shrink-0" />
                Montar Ficha
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrainerSection('ciclo');
                  setShowWeeklyCycle(true);
                }}
                className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  trainerSection === 'ciclo'
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                Ciclo Semanal
              </button>
              <button
                type="button"
                onClick={() => setTrainerSection('feedbacks')}
                className={`py-2 px-1.5 rounded-xl text-[10px] sm:text-[11px] font-black flex items-center justify-center gap-1 transition-all ${
                  trainerSection === 'feedbacks'
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                Feedbacks{fbCount > 0 ? ` (${fbCount})` : ''}
              </button>
            </div>
          );
        })()}

        {/* AI Smart Workout Generator Banner (100% Free) */}
        {trainerSection === 'ficha' && onApplyGeneratedPlan && (
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-orange-500/15 via-neutral-900 to-neutral-900 border border-orange-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-orange-400 shrink-0" />
                  Gerador IA de Treinos + Ciclo Semanal
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-400">
                  Grátis • {exercises.length} exercícios
                </span>
              </div>
              <p className="text-[11px] text-neutral-300 leading-snug">
                Lê objetivo, lesões/anamnese e PSE pós-treino de{' '}
                <strong className="text-white">{activeStudent.name.split(' ')[0]}</strong> e monta a divisão completa em 1 clique.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAiGenerator(true)}
              className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5 shrink-0 shadow-lg shadow-orange-500/20"
            >
              <Sparkles className="w-4 h-4" />
              Gerar com IA
            </button>
          </div>
        )}

        {/* National Gym Presets (A / B / C / D / E) with Instant Live Preview */}
        {trainerSection === 'ficha' && onApplyPresetSplits && (() => {
          const previewPreset = previewPresetLetter
            ? NATIONAL_GYM_PRESETS.find((p) => p.letter === previewPresetLetter) || null
            : null;
          return (
            <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Fichas Prontas (Padrão Nacional)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onApplyPresetSplits(activeStudent.id, 'ABC');
                    setPreviewPresetLetter(null);
                    setPresetAppliedMsg('Divisão completa A + B + C aplicada!');
                    setTimeout(() => setPresetAppliedMsg(null), 2800);
                  }}
                  className="text-[10px] font-black text-orange-400 hover:underline shrink-0"
                >
                  Aplicar A+B+C juntos
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {NATIONAL_GYM_PRESETS.map((preset) => {
                  const isSelected = previewPresetLetter === preset.letter;
                  return (
                    <button
                      key={preset.letter}
                      type="button"
                      onClick={() =>
                        setPreviewPresetLetter((curr) =>
                          curr === preset.letter ? null : preset.letter
                        )
                      }
                      className={`py-2 px-1 rounded-xl border text-center transition-all ${
                        isSelected
                          ? 'bg-orange-500 text-black border-orange-400 shadow-md shadow-orange-500/20'
                          : 'bg-neutral-950 text-white border-neutral-800 hover:border-orange-500/50'
                      }`}
                    >
                      <p className="text-sm font-black leading-none">{preset.letter}</p>
                      <p
                        className={`text-[8px] font-bold mt-1 truncate ${
                          isSelected ? 'text-black/80' : 'text-neutral-400'
                        }`}
                      >
                        {preset.shortTag}
                      </p>
                    </button>
                  );
                })}
              </div>

              {presetAppliedMsg && (
                <p className="text-[11px] font-black text-orange-400 bg-orange-500/15 border border-orange-500/30 rounded-xl px-2.5 py-1.5 text-center">
                  {presetAppliedMsg}
                </p>
              )}

              {previewPreset ? (
                <div className="p-3 rounded-xl bg-neutral-950 border border-orange-500/40 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-black text-white">
                        Treino {previewPreset.letter} — {previewPreset.title}
                      </p>
                      <p className="text-[10px] text-neutral-400">{previewPreset.focus}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewPresetLetter(null)}
                      className="p-1 rounded-lg text-neutral-500 hover:text-white"
                      aria-label="Fechar prévia"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1">
                    {previewPreset.exercises.map((item, idx) => {
                      const ex = exerciseMap.get(item.exerciseId);
                      if (!ex) return null;
                      return (
                        <div
                          key={item.exerciseId}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-black border border-neutral-900 text-[11px]"
                        >
                          <span className="font-bold text-white truncate">
                            {idx + 1}. {ex.name}
                          </span>
                          <span className="text-[10px] font-black text-orange-400 shrink-0">
                            {item.sets}x{item.reps}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onApplyPresetSplits(activeStudent.id, previewPreset.letter);
                      setPresetAppliedMsg(
                        `Treino ${previewPreset.letter} (${previewPreset.title}) aplicado em ${activeStudent.name}!`
                      );
                      setPreviewPresetLetter(null);
                      setTimeout(() => setPresetAppliedMsg(null), 3000);
                    }}
                    className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    Aplicar Treino {previewPreset.letter} em {activeStudent.name.split(' ')[0]}
                  </button>
                </div>
              ) : (
                <p className="text-[10px] text-neutral-500 text-center">
                  Toque em <strong>A, B, C, D ou E</strong> para ver a ficha completa antes de aplicar
                </p>
              )}
            </div>
          );
        })()}

        {/* Workout Splits (Treino A / B / C / D / E) + View All & Clear */}
        {onSelectSplit && onAddSplit && (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Treinos do Aluno ({activeStudent.workoutSplits?.length || 0})
              </label>
              <div className="flex items-center gap-2">
                {((activeStudent.workoutSplits?.length || 0) > 0 ||
                  activeStudent.enabledExercises.length > 0) && (
                  <button
                    type="button"
                    onClick={() => setShowFullWorkoutOverview((v) => !v)}
                    className="text-[10px] font-black text-white hover:text-orange-400 flex items-center gap-1"
                  >
                    <Eye className="w-3 h-3 text-orange-500" />
                    {showFullWorkoutOverview ? 'Ocultar Resumo' : 'Ver Todo o Treino'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowNewSplit((v) => !v)}
                  className="text-[10px] font-black text-orange-400 hover:underline"
                >
                  {showNewSplit ? 'Fechar' : '+ Personalizado'}
                </button>
              </div>
            </div>

            {(activeStudent.workoutSplits?.length || 0) === 0 &&
            activeStudent.enabledExercises.length === 0 ? (
              <div className="p-3 rounded-xl bg-black border border-dashed border-neutral-800 text-center">
                <p className="text-xs font-bold text-neutral-300">
                  Treinamento zerado para {activeStudent.name}
                </p>
                <p className="text-[10px] text-neutral-500 mt-0.5">
                  Clique em um modelo pré-setado acima (A, B, C ou Kit ABC) ou monte um treino personalizado abaixo.
                </p>
              </div>
            ) : (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(activeStudent.workoutSplits?.length
                  ? activeStudent.workoutSplits
                  : [
                      {
                        id: 'default-a',
                        label: 'A',
                        title: activeStudent.customWorkoutTitle || 'Treino Principal',
                        exercises: activeStudent.enabledExercises,
                      },
                    ]
                ).map((sp) => {
                  const isActSplit =
                    sp.id ===
                    (activeStudent.activeSplitId ||
                      activeStudent.workoutSplits?.[0]?.id ||
                      'default-a');
                  return (
                    <div key={sp.id} className="flex items-center shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectSplit(activeStudent.id, sp.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-black border transition-all ${
                          isActSplit
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-black text-neutral-300 border-neutral-800 hover:border-neutral-600'
                        }`}
                      >
                        Treino {sp.label}{' '}
                        <span className="opacity-70 font-bold">({sp.exercises.length})</span>
                      </button>
                      {onDeleteSplit && (activeStudent.workoutSplits?.length || 0) > 0 && isActSplit && (
                        <button
                          type="button"
                          onClick={() => onDeleteSplit(activeStudent.id, sp.id)}
                          className="ml-1 p-1 rounded-lg text-neutral-500 hover:text-red-400"
                          title={`Excluir Treino ${sp.label}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {showNewSplit && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSplitTitle}
                  onChange={(e) => setNewSplitTitle(e.target.value)}
                  placeholder="Nome do treino personalizado (ex: Glúteos & Pernas)..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
                <button
                  type="button"
                  onClick={() => {
                    onAddSplit(activeStudent.id, newSplitTitle || 'Personalizado');
                    setNewSplitTitle('');
                    setShowNewSplit(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-orange-500 text-black text-xs font-black"
                >
                  Criar
                </button>
              </div>
            )}

            {/* Weekly Repeating Cycle Editor (Mon-Sun) */}
            {trainerSection === 'ciclo' && onUpdateWeeklySchedule && (activeStudent.workoutSplits?.length || 0) > 0 && (() => {
              const splits = activeStudent.workoutSplits || [];
              const schedule = activeStudent.weeklySchedule || {};
              const configuredDays = WEEKDAYS.filter(
                (d) => schedule[d.key] && schedule[d.key] !== 'rest'
              ).length;

              const handleAutoFillWeek = () => {
                if (splits.length === 0) return;
                const next: WeeklySchedule = {
                  mon: splits[0 % splits.length].id,
                  tue: splits[1 % splits.length].id,
                  wed: splits[2 % splits.length].id,
                  thu: splits[3 % splits.length].id,
                  fri: splits[4 % splits.length].id,
                  sat: 'rest',
                  sun: 'rest',
                };
                onUpdateWeeklySchedule(activeStudent.id, next);
              };

              return (
                <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWeeklyCycle((v) => !v)}
                      className="flex items-center gap-1.5 text-left"
                    >
                      <Calendar className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <div>
                        <p className="text-[11px] font-black text-white flex items-center gap-1">
                          Ciclo Semanal Recorrente
                          {configuredDays > 0 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-orange-500/20 text-orange-400 text-[9px]">
                              {configuredDays}d/sem
                            </span>
                          )}
                        </p>
                        <p className="text-[9px] text-neutral-400">
                          Repete automaticamente toda semana até você alterar
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowWeeklyCycle((v) => !v)}
                      className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-[10px] font-black text-orange-400 shrink-0"
                    >
                      {showWeeklyCycle ? 'Ocultar' : 'Configurar'}
                    </button>
                  </div>

                  {showWeeklyCycle && (
                    <div className="space-y-2 pt-2 border-t border-neutral-900">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 text-orange-500" />
                          Defina o treino de cada dia:
                        </span>
                        <button
                          type="button"
                          onClick={handleAutoFillWeek}
                          className="px-2 py-1 rounded-lg bg-orange-500 text-black text-[10px] font-black"
                        >
                          Preencher Seg–Sex
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        {WEEKDAYS.map((day) => {
                          const assigned = schedule[day.key] || 'rest';
                          return (
                            <div
                              key={day.key}
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-neutral-950 border border-neutral-900"
                            >
                              <span className="text-[11px] font-black text-white w-16 shrink-0">
                                {day.label}
                              </span>
                              <select
                                value={assigned}
                                onChange={(e) =>
                                  onUpdateWeeklySchedule(activeStudent.id, {
                                    ...schedule,
                                    [day.key]: e.target.value,
                                  })
                                }
                                className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[11px] font-bold text-white focus:outline-none focus:border-orange-500"
                              >
                                <option value="rest">Descanso (OFF)</option>
                                {splits.map((sp) => (
                                  <option key={sp.id} value={sp.id}>
                                    Treino {sp.label} — {sp.title}
                                  </option>
                                ))}
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Full Workout Overview Panel (All Splits + Delete buttons) */}
            {showFullWorkoutOverview && (
              <div className="p-3 rounded-2xl bg-black border border-orange-500/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-black text-orange-400 uppercase tracking-wider">
                    Visão Completa — {activeStudent.name}
                  </p>
                  {onClearWorkouts && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!confirmClearAll) {
                          setConfirmClearAll(true);
                          setTimeout(() => setConfirmClearAll(false), 3500);
                        } else {
                          onClearWorkouts(activeStudent.id);
                          setConfirmClearAll(false);
                          setShowFullWorkoutOverview(false);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 transition-colors ${
                        confirmClearAll
                          ? 'bg-red-500 text-white'
                          : 'bg-neutral-900 border border-red-500/40 text-red-400 hover:bg-red-500 hover:text-white'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                      {confirmClearAll ? 'Confirmar: Zerar Tudo?' : 'Excluir Todo o Treino'}
                    </button>
                  )}
                </div>

                {(activeStudent.workoutSplits?.length
                  ? activeStudent.workoutSplits
                  : activeStudent.enabledExercises.length > 0
                  ? [
                      {
                        id: 'default-a',
                        label: 'A',
                        title: activeStudent.customWorkoutTitle || 'Treino Principal',
                        exercises: activeStudent.enabledExercises,
                      },
                    ]
                  : []
                ).map((sp) => (
                  <div
                    key={sp.id}
                    className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-black text-white">
                        Treino {sp.label} — <span className="text-orange-400">{sp.title}</span>
                      </p>
                      {onDeleteSplit && (activeStudent.workoutSplits?.length || 0) > 0 && (
                        <button
                          type="button"
                          onClick={() => onDeleteSplit(activeStudent.id, sp.id)}
                          className="px-2 py-0.5 rounded-lg bg-black border border-neutral-800 text-[10px] font-bold text-neutral-400 hover:text-red-400 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Excluir
                        </button>
                      )}
                    </div>
                    {sp.exercises.length === 0 ? (
                      <p className="text-[10px] text-neutral-500">Sem exercícios nesta divisão.</p>
                    ) : (
                      <div className="space-y-1">
                        {sp.exercises.map((item) => {
                          const ex = exerciseMap.get(item.exerciseId);
                          if (!ex) return null;
                          return (
                            <div
                              key={item.exerciseId}
                              className="flex items-center justify-between gap-2 px-2 py-1 rounded-lg bg-black text-[11px]"
                            >
                              <div className="min-w-0">
                                <p className="font-bold text-white truncate">{ex.name}</p>
                                <p className="text-[10px] text-neutral-400">
                                  {item.sets}x{item.reps} • {item.targetWeightKg}kg • {item.restSeconds}s
                                </p>
                              </div>
                              {onRemoveExerciseFromSplit && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    onRemoveExerciseFromSplit(activeStudent.id, sp.id, item.exerciseId)
                                  }
                                  className="p-1 text-neutral-500 hover:text-red-400 shrink-0"
                                  title={`Excluir ${ex.name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Editable Workout Title for this student */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
            Nome do Treino Habilitado
          </label>
          <input
            type="text"
            value={activeStudent.customWorkoutTitle}
            onChange={(e) => onUpdateWorkoutTitle(activeStudent.id, e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
          />
        </div>

        {/* Big Launch + QR Code Share Actions */}
        <div className="space-y-2">
          <button
            type="button"
            disabled={activeStudent.enabledExercises.length === 0}
            onClick={handleStartNow}
            className="w-full py-3.5 rounded-2xl bg-orange-500 disabled:opacity-40 hover:bg-orange-400 active:scale-[0.99] text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
          >
            <Play className="w-4 h-4 fill-black" />
            INICIAR TREINO DE {activeStudent.name.split(' ')[0].toUpperCase()}
          </button>
          <button
            type="button"
            disabled={activeStudent.enabledExercises.length === 0}
            onClick={() => onShareStudent(activeStudent)}
            className="w-full py-2.5 rounded-2xl bg-white disabled:opacity-40 hover:bg-neutral-200 text-black font-black text-xs flex items-center justify-center gap-2 transition-all"
          >
            <QrCode className="w-4 h-4" />
            Enviar para Celular do Aluno (QR Code / WhatsApp)
          </button>
        </div>
      </div>

      {/* Recent Post-Workout Feedbacks from this Student */}
      {trainerSection === 'feedbacks' && (() => {
        const feedbacks = studentSessions.filter(
          (s) => s.rpe !== undefined || s.feeling || s.feedbackNote
        );
        if (feedbacks.length === 0) {
          return (
            <div className="p-5 rounded-3xl bg-neutral-950 border border-neutral-800 text-center space-y-1">
              <p className="text-xs font-bold text-neutral-300">
                Nenhum feedback pós-treino de {activeStudent.name.split(' ')[0]} ainda.
              </p>
              <p className="text-[11px] text-neutral-500">
                Assim que o aluno finalizar um treino e responder o PSE (1–10) ou comentário, aparecerá aqui.
              </p>
            </div>
          );
        }
        const feelingLabel = (f?: WorkoutSession['feeling']) =>
          f === 'otimo'
            ? 'Ótimo'
            : f === 'normal'
            ? 'Normal'
            : f === 'cansado'
            ? 'Cansado'
            : f === 'dor'
            ? 'Senti Dor'
            : null;
        return (
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-orange-400 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" />
              Feedbacks Pós-Treino de {activeStudent.name.split(' ')[0]} ({feedbacks.length})
            </h3>
            <div className="space-y-2">
              {feedbacks.slice(0, 3).map((s) => {
                const d = new Date(s.dateISO);
                const dateLabel = d.toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                });
                return (
                  <div
                    key={s.id}
                    className={`p-3 rounded-2xl bg-black border space-y-1.5 ${
                      s.feeling === 'dor' ? 'border-red-500/50' : 'border-neutral-900'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-black text-white truncate">{s.dayTitle}</p>
                      <span className="text-[10px] text-neutral-500 shrink-0">{dateLabel}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {s.rpe !== undefined && (
                        <span className="px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-[10px] font-black">
                          PSE {s.rpe}/10
                        </span>
                      )}
                      {s.feeling && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                            s.feeling === 'dor'
                              ? 'bg-red-500/20 text-red-300 border-red-500/40'
                              : 'bg-neutral-900 text-neutral-200 border-neutral-800'
                          }`}
                        >
                          {feelingLabel(s.feeling)}
                        </span>
                      )}
                      <span className="text-[10px] text-neutral-400 font-bold">
                        {s.totalVolumeKg.toLocaleString('pt-BR')} kg
                      </span>
                    </div>
                    {s.feedbackNote && (
                      <p className="text-[11px] text-neutral-300 leading-relaxed bg-neutral-950 border border-neutral-900 rounded-xl px-2.5 py-1.5">
                        “{s.feedbackNote}”
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Enabled Exercises List with per-student Sets / Reps / Weight controls */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Exercícios Habilitados ({activeStudent.enabledExercises.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowExercisePicker((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black hover:bg-neutral-200 text-xs font-extrabold transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            {showExercisePicker ? 'Fechar Lista' : 'Habilitar Exercícios'}
          </button>
        </div>

        {/* Quick Preset Templates for this student */}
        {activeStudent.enabledExercises.length === 0 && (
          <div className="p-4 rounded-2xl bg-neutral-950 border border-dashed border-neutral-800 text-center space-y-3">
            <p className="text-xs text-neutral-400">
              Nenhum exercício habilitado ainda para <strong className="text-white">{activeStudent.name}</strong>.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() =>
                    onApplyPresetToStudent(
                      activeStudent.id,
                      p.days[0].title,
                      p.days[0].exercises
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-orange-500 hover:text-black border border-neutral-800 text-[11px] font-bold text-neutral-200 transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  Usar {p.days[0].label}: {p.name.split('—')[0].trim()}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Enabled Exercises Cards */}
        <div className="space-y-2">
          {activeStudent.enabledExercises.map((item, idx) => {
            const ex = exerciseMap.get(item.exerciseId);
            if (!ex) return null;
            return (
              <div
                key={item.exerciseId}
                className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {idx + 1}. {ex.name}
                    </p>
                    <p className="text-[11px] text-orange-400 font-medium truncate flex items-center gap-1 mt-0.5">
                      <Dumbbell className="w-3 h-3 shrink-0" />
                      {ex.equipment}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => onInspectExercise(ex)}
                      className="p-1.5 rounded-lg bg-neutral-900 text-neutral-300 hover:text-white"
                      title="Ver demonstração"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleExercise(activeStudent.id, ex)}
                      className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-orange-500"
                      title="Desabilitar exercício"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Trainer Prescription Controls */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-neutral-900">
                  <div>
                    <label className="text-[10px] text-neutral-500 block">Séries</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={item.sets}
                      onChange={(e) =>
                        onUpdateExerciseTarget(activeStudent.id, item.exerciseId, {
                          sets: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="mt-0.5 w-full px-2 py-1 rounded-lg bg-black border border-neutral-800 text-xs font-bold text-white text-center focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-neutral-500 block">Reps</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={item.reps}
                      onChange={(e) =>
                        onUpdateExerciseTarget(activeStudent.id, item.exerciseId, {
                          reps: Math.max(1, parseInt(e.target.value, 10) || 1),
                        })
                      }
                      className="mt-0.5 w-full px-2 py-1 rounded-lg bg-black border border-neutral-800 text-xs font-bold text-white text-center focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-neutral-500 block">Carga (kg)</label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={item.targetWeightKg}
                      onChange={(e) =>
                        onUpdateExerciseTarget(activeStudent.id, item.exerciseId, {
                          targetWeightKg: Math.max(0, parseFloat(e.target.value) || 0),
                        })
                      }
                      className="mt-0.5 w-full px-2 py-1 rounded-lg bg-black border border-neutral-800 text-xs font-bold text-orange-400 text-center focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Expandable Exercise Enabler Drawer */}
      {showExercisePicker && (
        <div className="p-3.5 rounded-3xl bg-neutral-950 border border-orange-500/40 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase tracking-wider text-orange-400">
              Habilitar / Desabilitar para {activeStudent.name.split(' ')[0]}
            </h4>
            <button
              type="button"
              onClick={() => setShowExercisePicker(false)}
              className="text-xs font-bold text-neutral-400 hover:text-white"
            >
              Concluir
            </button>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar exercício ou aparelho..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setMuscleFilter('Todos')}
              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                muscleFilter === 'Todos'
                  ? 'bg-orange-500 text-black border-orange-500'
                  : 'bg-black text-neutral-400 border-neutral-800'
              }`}
            >
              Todos
            </button>
            {MUSCLE_GROUPS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMuscleFilter(m.id)}
                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  muscleFilter === m.id
                    ? 'bg-orange-500 text-black border-orange-500'
                    : 'bg-black text-neutral-400 border-neutral-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
            {filteredCatalog.map((ex) => {
              const enabled = enabledIds.has(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onToggleExercise(activeStudent.id, ex)}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition-all ${
                    enabled
                      ? 'bg-orange-500/15 border-orange-500 text-white'
                      : 'bg-black border-neutral-800 text-neutral-300 hover:border-neutral-700'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold truncate">{ex.name}</p>
                    <p className="text-[10px] text-neutral-400 truncate">
                      {ex.primaryMuscle} • {ex.equipment}
                    </p>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors shrink-0 ${
                      enabled ? 'bg-orange-500 justify-end' : 'bg-neutral-800 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shadow">
                      {enabled && <Check className="w-3 h-3 text-black stroke-[3]" />}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* New Student Modal */}
      </>
      )}
      {showNewStudent && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleCreateStudent}
            className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
              <h3 className="text-sm font-black text-white">Cadastrar Novo Aluno</h3>
              <button
                type="button"
                onClick={() => setShowNewStudent(false)}
                className="p-1.5 rounded-full bg-neutral-900 text-neutral-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-neutral-300">Nome do Aluno</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: João Pedro"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-neutral-300">
                    CPF <span className="text-orange-500">*</span>
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={newCpf}
                    onChange={(e) => {
                      setNewCpf(formatCPF(e.target.value));
                      setNewCpfError(null);
                    }}
                    placeholder="000.000.000-00"
                    maxLength={14}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-mono text-white focus:outline-none focus:border-orange-500"
                  />
                  {newCpfError && (
                    <div className="mt-1 p-2 rounded-xl bg-amber-500/15 border border-amber-500/40 space-y-1.5">
                      <p className="text-[10px] font-bold text-amber-300 leading-snug">
                        {newCpfError}
                      </p>
                      {duplicateStudent && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowNewStudent(false);
                            setEditingStudent(duplicateStudent);
                            setNewCpfError(null);
                            setDuplicateStudent(null);
                          }}
                          className="w-full py-1.5 px-2.5 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[10px] font-black transition-colors"
                        >
                          Atualizar dados de {duplicateStudent.name}
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-300">Data de Nascimento</label>
                  <input
                    type="date"
                    value={newBirthDate}
                    onChange={(e) => setNewBirthDate(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <AddressWithCepField
                address={newAddress}
                onChangeAddress={setNewAddress}
                addressLabel="Endereço (Rua, Nº, Bairro, Cidade/UF)"
              />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-neutral-300">Usuário (Login)</label>
                  <input
                    type="text"
                    autoCapitalize="none"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Ex: joao"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-300">Senha do Aluno</label>
                  <input
                    type="text"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Ex: 1234"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300">Modelo Anatômico</label>
                <div className="mt-1 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setNewGender('male')}
                    className={`py-2 rounded-xl text-xs font-black border transition-colors ${
                      newGender === 'male'
                        ? 'bg-orange-500 text-black border-orange-500'
                        : 'bg-black text-neutral-400 border-neutral-800'
                    }`}
                  >
                    Masculino
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewGender('female')}
                    className={`py-2 rounded-xl text-xs font-black border transition-colors ${
                      newGender === 'female'
                        ? 'bg-orange-500 text-black border-orange-500'
                        : 'bg-black text-neutral-400 border-neutral-800'
                    }`}
                  >
                    Feminino
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-neutral-300">Objetivo</label>
                  <select
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value as Student['goal'])}
                    className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white"
                  >
                    <option value="Hipertrofia">Hipertrofia</option>
                    <option value="Definição">Definição</option>
                    <option value="Força">Força</option>
                    <option value="Emagrecimento">Emagrecimento</option>
                    <option value="Condicionamento">Condicionamento</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-neutral-300">Nível</label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as Student['level'])}
                    className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white"
                  >
                    <option value="Iniciante">Iniciante</option>
                    <option value="Intermediário">Intermediário</option>
                    <option value="Avançado">Avançado</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300">Peso Corporal (kg)</label>
                <input
                  type="number"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300">
                  Observações / Restrições (opcional)
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Ex: Dor no ombro direito, focar em máquinas guiadas..."
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="p-4 border-t border-neutral-800 bg-black">
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-sm"
              >
                Cadastrar e Selecionar Aluno
              </button>
            </div>
          </form>
        </div>
      )}

      {showAiGenerator && activeStudent && onApplyGeneratedPlan && (
        <AiWorkoutModal
          student={activeStudent}
          exercises={exercises}
          studentSessions={studentSessions}
          onApplyPlan={(splits, weeklySchedule) => {
            onApplyGeneratedPlan(activeStudent.id, splits, weeklySchedule);
            setPresetAppliedMsg(
              `Treino IA (${splits.map((s) => s.label).join('/')}) + Ciclo Semanal aplicado!`
            );
            setTimeout(() => setPresetAppliedMsg(null), 3500);
          }}
          onClose={() => setShowAiGenerator(false)}
        />
      )}

      {showAnamnesis && activeStudent && onSaveAnamnesis && (
        <AnamnesisModal
          student={activeStudent}
          onSave={(rec) => {
            onSaveAnamnesis(activeStudent.id, rec);
            setShowAnamnesis(false);
          }}
          onClose={() => setShowAnamnesis(false)}
        />
      )}

      {editingStudent && (
        <EditStudentModal
          student={editingStudent}
          existingStudents={students}
          onSave={(patch) => {
            onUpdateStudent(editingStudent.id, patch);
            setEditingStudent(null);
          }}
          onClose={() => setEditingStudent(null)}
        />
      )}
    </div>
  );
};

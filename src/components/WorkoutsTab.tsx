import React, { useState } from 'react';
import {
  Play,
  Flame,
  Calendar,
  Zap,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Plus,
  Clock,
  Dumbbell,
  X,
  UserCheck,
  AlertTriangle,
  CreditCard,
  MapPin,
  Layers,
} from 'lucide-react';
import {
  Exercise,
  GymClassSession,
  MembershipPlan,
  MuscleGroup,
  Student,
  WeekdayKey,
  WorkoutDay,
  WorkoutPlan,
  WorkoutSession,
} from '../types';
import { formatBRL, formatDateBR, getPlanById } from '../utils/billing';
import { resolveExerciseMedia } from '../utils/exerciseMedia';

const BUILDER_MUSCLES: MuscleGroup[] = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Pernas',
  'Glúteos',
  'Panturrilhas',
  'Abdômen',
  'Cardio',
];

const QUICK_MUSCLE_COMBOS: ReadonlyArray<{ label: string; muscles: MuscleGroup[] }> = [
  { label: 'Costas + Bíceps', muscles: ['Costas', 'Bíceps'] },
  { label: 'Peito + Tríceps', muscles: ['Peito', 'Tríceps'] },
  { label: 'Costas + Peito', muscles: ['Costas', 'Peito'] },
  { label: 'Pernas + Glúteos', muscles: ['Pernas', 'Glúteos'] },
  { label: 'Ombros + Abdômen', muscles: ['Ombros', 'Abdômen'] },
];

interface WorkoutsTabProps {
  plans: WorkoutPlan[];
  activePlan: WorkoutPlan;
  activeStudent: Student;
  sessions: WorkoutSession[];
  membershipPlans: MembershipPlan[];
  gymClasses?: GymClassSession[];
  exercises: Exercise[];
  onSelectPlan: (planId: string) => void;
  onStartWorkout: (planName: string, day: WorkoutDay) => void;
  onCreatePlan: (plan: WorkoutPlan) => void;
  onInspectExercise: (ex: Exercise) => void;
  onSelectSplit?: (splitId: string) => void;
  onCheckIn?: () => { ok: boolean; message: string };
  onToggleClassBooking?: (classId: string) => { ok: boolean; message: string };
  onOpenGroupWorkout?: () => void;
}

export const WorkoutsTab: React.FC<WorkoutsTabProps> = ({
  plans,
  activePlan,
  activeStudent,
  sessions,
  membershipPlans,
  gymClasses = [],
  exercises,
  onSelectPlan,
  onStartWorkout,
  onCreatePlan,
  onInspectExercise,
  onSelectSplit,
  onCheckIn,
  onToggleClassBooking,
  onOpenGroupWorkout,
}) => {
  const [expandedDayId, setExpandedDayId] = useState<string>(activePlan.days[0]?.id || '');
  const [showBuilder, setShowBuilder] = useState(false);
  const [checkInMsg, setCheckInMsg] = useState<string | null>(null);
  const [classToast, setClassToast] = useState<string | null>(null);

  const [planName, setPlanName] = useState('');
  const [dayTitle, setDayTitle] = useState('Meu Treino Personalizado');
  const [selectedMuscles, setSelectedMuscles] = useState<MuscleGroup[]>(['Costas', 'Bíceps']);
  const [selectedExIds, setSelectedExIds] = useState<string[]>([]);

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const toggleBuilderMuscle = (muscle: MuscleGroup) => {
    setSelectedMuscles((prev) =>
      prev.includes(muscle) ? prev.filter((m) => m !== muscle) : [...prev, muscle]
    );
  };

  const applyMuscleCombo = (muscles: MuscleGroup[], autoPickPerMuscle = 3) => {
    setSelectedMuscles(muscles);
    const autoIds: string[] = [];
    for (const muscle of muscles) {
      const groupExs = exercises.filter((ex) => ex.primaryMuscle === muscle).slice(0, autoPickPerMuscle);
      for (const ex of groupExs) autoIds.push(ex.id);
    }
    setSelectedExIds(autoIds);
    setPlanName(`Treino ${muscles.join(' + ')}`);
    setDayTitle(`Treino de Hoje — ${muscles.join(' + ')}`);
    setShowBuilder(true);
  };

  const autoSelectForMuscle = (muscle: MuscleGroup, count = 4) => {
    const groupIds = exercises
      .filter((ex) => ex.primaryMuscle === muscle)
      .slice(0, count)
      .map((ex) => ex.id);
    setSelectedExIds((prev) => Array.from(new Set([...prev, ...groupIds])));
  };

  const toggleBuilderEx = (id: string) => {
    setSelectedExIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleStartBuilderNow = () => {
    if (selectedExIds.length === 0) return;
    const chosenExercises = selectedExIds
      .map((id) => exerciseMap.get(id))
      .filter((x): x is Exercise => Boolean(x));
    const focusMuscles = Array.from(new Set(chosenExercises.map((ex) => ex.primaryMuscle)));
    const title = dayTitle.trim() || `Treino ${focusMuscles.join(' + ')}`;
    onStartWorkout(planName.trim() || title, {
      id: `quick-muscle-${Date.now()}`,
      label: focusMuscles.join(' + ') || 'Hoje',
      title,
      focusMuscles,
      estimatedMinutes: Math.max(25, chosenExercises.length * 7),
      exercises: chosenExercises.map((ex) => ({
        exerciseId: ex.id,
        sets: ex.defaultSets,
        reps: ex.defaultReps,
        restSeconds: ex.defaultRestSeconds,
        targetWeightKg: ex.defaultWeightKg,
      })),
    });
    setShowBuilder(false);
  };

  const handleSaveCustomPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim() || selectedExIds.length === 0) return;

    const chosenExercises = selectedExIds
      .map((id) => exerciseMap.get(id))
      .filter((x): x is Exercise => Boolean(x));

    const focusMuscles = Array.from(
      new Set(chosenExercises.map((ex) => ex.primaryMuscle))
    ).slice(0, 4);

    const newPlan: WorkoutPlan = {
      id: `custom-${Date.now()}`,
      name: planName.trim(),
      subtitle: `Ficha Personalizada (${chosenExercises.length} exercícios)`,
      level: 'Intermediário',
      goal: 'Hipertrofia',
      daysPerWeek: 3,
      description: 'Ficha personalizada criada diretamente no CrossTraining Coach.',
      accentColor: '#FF6B00',
      isCustom: true,
      days: [
        {
          id: `custom-day-${Date.now()}`,
          label: 'Treino 1',
          title: dayTitle.trim() || 'Treino Principal',
          focusMuscles,
          estimatedMinutes: Math.max(25, chosenExercises.length * 8),
          exercises: chosenExercises.map((ex) => ({
            exerciseId: ex.id,
            sets: ex.defaultSets,
            reps: ex.defaultReps,
            restSeconds: ex.defaultRestSeconds,
            targetWeightKg: ex.defaultWeightKg,
          })),
        },
      ],
    };

    onCreatePlan(newPlan);
    setExpandedDayId(newPlan.days[0].id);
    setPlanName('');
    setSelectedExIds([]);
    setShowBuilder(false);
  };

  const handleStartStudentCustom = () => {
    if (activeStudent.enabledExercises.length === 0) return;
    const muscles = Array.from(
      new Set(
        activeStudent.enabledExercises
          .map((t) => exerciseMap.get(t.exerciseId)?.primaryMuscle)
          .filter((m): m is MuscleGroup => Boolean(m))
      )
    );
    onStartWorkout('Treino do Treinador', {
      id: `student-custom-${activeStudent.id}`,
      label: 'Personalizado',
      title: activeStudent.customWorkoutTitle,
      focusMuscles: muscles,
      estimatedMinutes: Math.max(20, activeStudent.enabledExercises.length * 8),
      exercises: activeStudent.enabledExercises,
    });
  };

  // Compute current week (Mon-Sun) training check-ins for the student
  const weekDays = (() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() + mondayOffset);
    const labels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
    const trainedDates = new Set(
      sessions.map((s) => new Date(s.dateISO).toISOString().slice(0, 10))
    );
    const todayKey = now.toISOString().slice(0, 10);
    return labels.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      return {
        label,
        key,
        trained: trainedDates.has(key),
        isToday: key === todayKey,
      };
    });
  })();
  const trainedThisWeek = weekDays.filter((d) => d.trained).length;

  const membership = activeStudent.membership;
  const activeMembershipPlan = membership
    ? getPlanById(membershipPlans, membership.planId)
    : null;

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">
            Meu Treino
          </h1>
          <p className="text-xs text-neutral-400">
            Ficha prescrita para {activeStudent.name} • {activeStudent.goal}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowBuilder(true)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 border border-orange-500/40 text-xs font-bold transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          Criar Ficha
        </button>
      </div>

      {/* Membership Status Alert (when pending / overdue / paused) */}
      {membership && activeMembershipPlan && membership.status !== 'ativa' && (
        <div
          className={`p-3.5 rounded-2xl border flex items-start gap-2.5 ${
            membership.status === 'atrasada' || membership.status === 'cancelada'
              ? 'bg-red-500/10 border-red-500/40 text-red-200'
              : 'bg-orange-500/10 border-orange-500/40 text-orange-200'
          }`}
        >
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              membership.status === 'atrasada' || membership.status === 'cancelada'
                ? 'text-red-400'
                : 'text-orange-400'
            }`}
          />
          <div className="min-w-0 text-[11px] leading-relaxed">
            <p className="font-black text-white">
              {membership.status === 'atrasada'
                ? 'Cobrança do plano em atraso'
                : membership.status === 'trancada'
                ? 'Matrícula temporariamente trancada'
                : membership.status === 'cancelada'
                ? 'Matrícula cancelada'
                : 'Pagamento do ciclo pendente'}
            </p>
            <p className="text-neutral-300 mt-0.5">
              Plano <strong>{activeMembershipPlan.name}</strong> ({formatBRL(membership.priceBRL)} •{' '}
              {activeMembershipPlan.recurrenceLabel}) — Próximo vencimento:{' '}
              <strong>{formatDateBR(membership.nextBillingDateISO)}</strong>. Procure a recepção para regularizar.
            </p>
          </div>
        </div>
      )}

      {/* Weekly Frequency Strip (Seg-Dom) + Active Plan Chip */}
      <div className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-white flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500" />
            Frequência da Semana ({trainedThisWeek}/7 dias)
          </span>
          {membership && activeMembershipPlan && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black border border-neutral-800 text-[10px] font-bold text-neutral-300">
              <CreditCard className="w-3 h-3 text-orange-500" />
              {activeMembershipPlan.name}
            </span>
          )}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((d) => (
            <div
              key={d.key}
              className={`py-1.5 rounded-xl text-center border transition-all ${
                d.trained
                  ? 'bg-orange-500 border-orange-400 text-black'
                  : d.isToday
                  ? 'bg-black border-orange-500/60 text-white'
                  : 'bg-black border-neutral-900 text-neutral-500'
              }`}
            >
              <p className="text-[9px] font-black uppercase">{d.label}</p>
              <div className="mt-0.5 flex justify-center">
                {d.trained ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-black" />
                ) : (
                  <span
                    className={`w-1.5 h-1.5 rounded-full my-1 ${
                      d.isToday ? 'bg-orange-500' : 'bg-neutral-800'
                    }`}
                  />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Daily Gym Check-in Button */}
        {onCheckIn && (() => {
          const todayKey = new Date().toISOString().slice(0, 10);
          const todayCheck = (activeStudent.checkIns || []).find(
            (c) => c.dateISO.slice(0, 10) === todayKey
          );
          const timeLabel = todayCheck
            ? new Date(todayCheck.dateISO).toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
              })
            : null;
          return (
            <div className="pt-1">
              {todayCheck ? (
                <div className="w-full py-2 px-3 rounded-xl bg-orange-500/15 border border-orange-500/40 text-orange-300 text-[11px] font-black flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-500" />
                  Check-in na academia realizado hoje às {timeLabel}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const res = onCheckIn();
                    setCheckInMsg(res.message);
                    setTimeout(() => setCheckInMsg(null), 3500);
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-black hover:bg-neutral-900 border border-neutral-700 hover:border-orange-500 text-white text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  Fazer Check-in na Academia
                </button>
              )}
              {checkInMsg && (
                <p className="text-[10px] font-bold text-orange-400 text-center mt-1">
                  {checkInMsg}
                </p>
              )}
            </div>
          );
        })()}
      </div>

      {/* Collective Classes & CrossTraining WOD Schedule */}
      {gymClasses.length > 0 && onToggleClassBooking && (
        <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-500" />
                Agenda de Aulas & WOD
              </h2>
              <p className="text-[10px] text-neutral-400">
                Reserve sua vaga nas aulas coletivas de CrossTraining e HIIT
              </p>
            </div>
            <span className="text-[10px] font-bold text-orange-400">
              {gymClasses.length} turma(s)
            </span>
          </div>

          {classToast && (
            <p className="text-[11px] font-bold text-orange-300 bg-orange-500/15 border border-orange-500/40 rounded-xl px-3 py-1.5">
              {classToast}
            </p>
          )}

          <div className="space-y-2">
            {gymClasses.map((cls) => {
              const booked = cls.enrolledStudentIds.includes(activeStudent.id);
              const full = cls.enrolledStudentIds.length >= cls.capacity && !booked;
              return (
                <div
                  key={cls.id}
                  className={`p-3 rounded-2xl bg-black border space-y-2 ${
                    booked ? 'border-orange-500' : 'border-neutral-900'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-400 text-[9px] font-black uppercase">
                          {cls.modality}
                        </span>
                        <span className="text-[10px] font-bold text-neutral-300">
                          {cls.dayLabel} • {cls.time}
                        </span>
                      </div>
                      <p className="text-xs font-black text-white mt-1">{cls.title}</p>
                      <p className="text-[10px] text-neutral-400">
                        Prof. {cls.trainerName} • {cls.enrolledStudentIds.length}/{cls.capacity} vagas
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={full}
                      onClick={() => {
                        const res = onToggleClassBooking(cls.id);
                        setClassToast(res.message);
                        setTimeout(() => setClassToast(null), 2800);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black shrink-0 transition-colors ${
                        booked
                          ? 'bg-orange-500 text-black'
                          : full
                          ? 'bg-neutral-900 text-neutral-600 cursor-not-allowed'
                          : 'bg-neutral-900 hover:bg-orange-500 hover:text-black text-white border border-neutral-700'
                      }`}
                    >
                      {booked ? 'Reservado ✓' : full ? 'Lotada' : 'Reservar'}
                    </button>
                  </div>
                  {cls.wodDescription && (
                    <p className="text-[10px] text-neutral-400 leading-relaxed border-t border-neutral-900 pt-1.5">
                      <strong className="text-orange-400">WOD:</strong> {cls.wodDescription}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Shortcut: Train by Muscle Group (e.g. Costas + Peito) */}
      {onOpenGroupWorkout && (
        <button
          type="button"
          onClick={onOpenGroupWorkout}
          className="w-full p-3.5 rounded-2xl bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-orange-500 flex items-center justify-between gap-3 text-left transition-all"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-500 flex items-center justify-center shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-black text-white">
                Malhar por Grupo Muscular
              </p>
              <p className="text-[11px] text-neutral-400 truncate">
                Marque 2 ou mais membros (ex.: Costas + Peito) e escolha os exercícios
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-orange-500 text-black text-[10px] font-black shrink-0">
            Escolher
          </span>
        </button>
      )}

      {/* Repeating Weekly Cycle programmed by Trainer */}
      {(() => {
        const schedule = activeStudent.weeklySchedule;
        const splits = activeStudent.workoutSplits || [];
        if (!schedule || splits.length === 0) return null;
        const hasAnyDay = Object.values(schedule).some((v) => v && v !== 'rest');
        if (!hasAnyDay) return null;

        const daysList: { key: WeekdayKey; short: string; full: string }[] = [
          { key: 'mon', short: 'Seg', full: 'Segunda' },
          { key: 'tue', short: 'Ter', full: 'Terça' },
          { key: 'wed', short: 'Qua', full: 'Quarta' },
          { key: 'thu', short: 'Qui', full: 'Quinta' },
          { key: 'fri', short: 'Sex', full: 'Sexta' },
          { key: 'sat', short: 'Sáb', full: 'Sábado' },
          { key: 'sun', short: 'Dom', full: 'Domingo' },
        ];
        const jsDay = new Date().getDay(); // 0=Sun..6=Sat
        const todayKey: WeekdayKey =
          jsDay === 0 ? 'sun' : daysList[jsDay - 1].key;
        const todayMeta = daysList.find((d) => d.key === todayKey)!;
        const todayAssigned = schedule[todayKey] || 'rest';
        const todaySplit =
          todayAssigned !== 'rest'
            ? splits.find((sp) => sp.id === todayAssigned) || null
            : null;

        const launchSplit = (sp: (typeof splits)[number]) => {
          const muscles = Array.from(
            new Set(
              sp.exercises
                .map((t) => exerciseMap.get(t.exerciseId)?.primaryMuscle)
                .filter((m): m is MuscleGroup => Boolean(m))
            )
          );
          onStartWorkout('Ciclo Semanal', {
            id: `cycle-${sp.id}`,
            label: `Treino ${sp.label}`,
            title: `Treino ${sp.label} — ${sp.title}`,
            focusMuscles: muscles,
            estimatedMinutes: Math.max(20, sp.exercises.length * 8),
            exercises: sp.exercises,
          });
        };

        return (
          <div className="p-3.5 rounded-2xl bg-neutral-950 border border-orange-500/40 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                Ciclo Semanal (Repete Toda Semana)
              </span>
              <span className="text-[10px] font-bold text-orange-400">
                Hoje: {todayMeta.full}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {daysList.map((d) => {
                const val = schedule[d.key] || 'rest';
                const sp = val !== 'rest' ? splits.find((s) => s.id === val) : null;
                const isToday = d.key === todayKey;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => {
                      if (sp && onSelectSplit) onSelectSplit(sp.id);
                    }}
                    className={`py-1.5 px-0.5 rounded-xl border text-center transition-all ${
                      isToday
                        ? 'bg-orange-500 border-orange-400 text-black'
                        : sp
                        ? 'bg-black border-neutral-800 text-white hover:border-orange-500/50'
                        : 'bg-black/60 border-neutral-900 text-neutral-600'
                    }`}
                  >
                    <p className="text-[9px] font-black uppercase">{d.short}</p>
                    <p className="text-[10px] font-black mt-0.5">
                      {sp ? sp.label : 'OFF'}
                    </p>
                  </button>
                );
              })}
            </div>

            {todaySplit && todaySplit.exercises.length > 0 ? (
              <button
                type="button"
                onClick={() => launchSplit(todaySplit)}
                className="w-full py-2.5 px-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                Iniciar Treino de Hoje: Treino {todaySplit.label} ({todaySplit.title})
              </button>
            ) : (
              <p className="text-[11px] text-neutral-400 text-center py-1 bg-black rounded-xl border border-neutral-900">
                Hoje ({todayMeta.full}) é dia de <strong className="text-white">Descanso / Recuperação</strong> no seu ciclo semanal.
              </p>
            )}
          </div>
        );
      })()}

      {/* Student's Personalized Workout Card (Enabled by Trainer) */}
      <div className="p-4 rounded-3xl bg-neutral-950 border-2 border-orange-500 space-y-3 shadow-lg shadow-orange-500/10">
        {/* Split Selector (Treino A / B / C) when student has multiple splits */}
        {onSelectSplit && (activeStudent.workoutSplits?.length || 0) > 1 && (
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {activeStudent.workoutSplits!.map((sp) => {
              const isAct =
                sp.id === (activeStudent.activeSplitId || activeStudent.workoutSplits![0].id);
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => onSelectSplit(sp.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border shrink-0 transition-all ${
                    isAct
                      ? 'bg-orange-500 text-black border-orange-400'
                      : 'bg-black text-neutral-300 border-neutral-800 hover:border-neutral-600'
                  }`}
                >
                  Treino {sp.label}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-orange-500 text-black">
            <UserCheck className="w-3 h-3" />
            Treino de {activeStudent.name}
          </span>
          <span className="text-xs font-bold text-neutral-400">
            {activeStudent.enabledExercises.length} exercício(s)
          </span>
        </div>

        <div>
          <h2 className="text-base font-black text-white">
            {activeStudent.customWorkoutTitle || 'Aguardando treino do treinador'}
          </h2>
          {activeStudent.notes && (
            <p className="text-[11px] text-neutral-400 mt-0.5">{activeStudent.notes}</p>
          )}
        </div>

        {activeStudent.enabledExercises.length > 0 ? (
          <>
            <div className="space-y-1.5">
              {activeStudent.enabledExercises.map((item, idx) => {
                const ex = exerciseMap.get(item.exerciseId);
                if (!ex) return null;
                return (
                  <div
                    key={item.exerciseId}
                    onClick={() => onInspectExercise(ex)}
                    className="flex items-center justify-between p-2 rounded-xl bg-black border border-neutral-900 hover:border-orange-500/40 cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="text-xs font-bold text-white truncate">
                        {idx + 1}. {ex.name}
                      </p>
                      <p className="text-[10px] text-orange-400 truncate">
                        {ex.equipment}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] font-bold text-white bg-neutral-900 px-2 py-1 rounded-lg border border-neutral-800">
                      {item.sets}x{item.reps} • {item.targetWeightKg}kg
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleStartStudentCustom}
              className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Play className="w-4 h-4 fill-black" />
              Iniciar Treino Personalizado
            </button>
          </>
        ) : (
          <p className="text-xs text-neutral-500 py-2">
            Nenhum exercício habilitado no Painel do Treinador para este aluno.
          </p>
        )}
      </div>

      {/* Active Pre-built Plan Hero Card */}
      <div className="rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-800">
        <div className="p-4 border-b border-neutral-900">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-neutral-900 text-orange-400 border border-neutral-800">
              <CheckCircle2 className="w-3 h-3" />
              Modelo Ativo
            </span>
            <span className="text-xs font-semibold text-neutral-400">
              {activePlan.days.length} treino(s)
            </span>
          </div>

          <h2 className="text-lg font-black text-white mt-2">{activePlan.name}</h2>
          <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
            {activePlan.description}
          </p>

          <div className="grid grid-cols-3 gap-2 mt-4">
            <div className="p-2.5 rounded-2xl bg-black border border-neutral-800 text-center">
              <Zap className="w-4 h-4 text-orange-500 mx-auto mb-1" />
              <p className="text-[10px] text-neutral-500">Nível</p>
              <p className="text-xs font-bold text-white">{activePlan.level}</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-black border border-neutral-800 text-center">
              <Flame className="w-4 h-4 text-orange-500 mx-auto mb-1" />
              <p className="text-[10px] text-neutral-500">Objetivo</p>
              <p className="text-xs font-bold text-white">{activePlan.goal}</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-black border border-neutral-800 text-center">
              <Calendar className="w-4 h-4 text-orange-500 mx-auto mb-1" />
              <p className="text-[10px] text-neutral-500">Frequência</p>
              <p className="text-xs font-bold text-white">{activePlan.daysPerWeek}x / sem</p>
            </div>
          </div>
        </div>

        {/* Workout Days List */}
        <div className="p-3.5 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500 px-1">
            Sessões do Modelo
          </p>
          {activePlan.days.map((day) => {
            const isOpen = expandedDayId === day.id;
            return (
              <div
                key={day.id}
                className="rounded-2xl bg-black border border-neutral-800 overflow-hidden"
              >
                <div
                  onClick={() => setExpandedDayId(isOpen ? '' : day.id)}
                  className="p-3.5 flex items-center justify-between cursor-pointer hover:bg-neutral-950 transition-colors"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-orange-500/15 text-orange-400 border border-orange-500/30">
                        {day.label}
                      </span>
                      <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> ~{day.estimatedMinutes} min
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1 truncate">
                      {day.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      {day.exercises.length} exercícios • {day.focusMuscles.join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartWorkout(activePlan.name, day);
                      }}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-orange-500 text-black text-xs font-black flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" />
                      Iniciar
                    </button>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-neutral-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-neutral-500" />
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-neutral-900 space-y-1.5">
                    {day.exercises.map((item, idx) => {
                      const ex = exerciseMap.get(item.exerciseId);
                      if (!ex) return null;
                      return (
                        <div
                          key={`${day.id}-${item.exerciseId}-${idx}`}
                          onClick={() => onInspectExercise(ex)}
                          className="flex items-center justify-between p-2 rounded-xl bg-neutral-950 hover:bg-neutral-900 cursor-pointer transition-colors"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="text-xs font-semibold text-white truncate">
                              {idx + 1}. {ex.name}
                            </p>
                            <p className="text-[10px] text-orange-400 truncate flex items-center gap-1 mt-0.5">
                              <Dumbbell className="w-2.5 h-2.5 shrink-0" />
                              {ex.equipment}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] font-bold text-neutral-200 bg-neutral-900 px-2 py-1 rounded-lg border border-neutral-800">
                            {item.sets}x{item.reps}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Other Available Plans */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 px-1">
          Outros Modelos Prontos
        </h3>
        <div className="space-y-2.5">
          {plans
            .filter((p) => p.id !== activePlan.id)
            .map((plan) => (
              <div
                key={plan.id}
                className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-neutral-900 text-neutral-300 border border-neutral-800">
                      {plan.level}
                    </span>
                    <span className="text-[11px] text-neutral-400">{plan.daysPerWeek}x/sem</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1 truncate">{plan.name}</h4>
                  <p className="text-xs text-neutral-400 line-clamp-2 mt-0.5">{plan.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlan(plan.id);
                    setExpandedDayId(plan.days[0]?.id || '');
                  }}
                  className="shrink-0 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-orange-500 text-white hover:text-black border border-neutral-800 text-xs font-black transition-colors"
                >
                  Ativar
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* Montar Treino de Hoje por Parte do Corpo (3 a 4+ exercícios por membro) */}
      <div className="rounded-3xl border border-orange-500/40 bg-gradient-to-br from-orange-500/15 via-neutral-950 to-black p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-orange-500 text-black">
              <Dumbbell className="w-3 h-3" />
              Treino por Parte do Corpo
            </span>
            <h2 className="text-sm font-black text-white mt-1">
              O que você vai malhar hoje?
            </h2>
            <p className="text-[11px] text-neutral-400">
              Escolha os grupos musculares e marque 3, 4 ou mais máquinas diferentes para cada parte.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_MUSCLE_COMBOS.map((combo) => (
            <button
              key={combo.label}
              type="button"
              onClick={() => applyMuscleCombo(combo.muscles, 3)}
              className="px-3 py-1.5 rounded-xl bg-black hover:bg-orange-500 text-white hover:text-black border border-neutral-800 hover:border-orange-400 text-[11px] font-bold transition-colors"
            >
              {combo.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowBuilder(true)}
          className="w-full py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Montar Treino Personalizado por Músculo
        </button>
      </div>

      {/* Custom Plan Builder Modal */}
      {showBuilder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveCustomPlan}
            className="w-full max-w-md max-h-[85dvh] bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
              <div>
                <h3 className="text-sm font-black text-white">Montar Treino por Parte do Corpo</h3>
                <p className="text-[10px] text-neutral-400">
                  Selecione os grupos e marque 3 a 4+ exercícios por membro
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="p-1.5 rounded-full bg-neutral-900 text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-4">
              {/* Step 1: Select Muscle Groups */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-white">
                    1. Quais partes você vai treinar?
                  </label>
                  <span className="text-[10px] font-bold text-orange-400">
                    {selectedMuscles.length} parte(s)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {BUILDER_MUSCLES.map((muscle) => {
                    const active = selectedMuscles.includes(muscle);
                    const countInGroup = exercises.filter(
                      (ex) => ex.primaryMuscle === muscle && selectedExIds.includes(ex.id)
                    ).length;
                    return (
                      <button
                        key={muscle}
                        type="button"
                        onClick={() => toggleBuilderMuscle(muscle)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                          active
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-black text-neutral-300 border-neutral-800 hover:border-neutral-600'
                        }`}
                      >
                        {muscle}
                        {countInGroup > 0 ? ` (${countInGroup})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Exercises separated by each chosen muscle group */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-white">
                    2. Escolha 3 a 4+ exercícios por parte
                  </label>
                  <span className="text-xs font-black text-orange-400">
                    {selectedExIds.length} no total
                  </span>
                </div>

                {selectedMuscles.length === 0 ? (
                  <p className="text-xs text-neutral-400 text-center py-6 rounded-2xl border border-dashed border-neutral-800">
                    Marque acima pelo menos uma parte do corpo (ex: Costas, Peito, Pernas ou Glúteos).
                  </p>
                ) : (
                  selectedMuscles.map((muscle) => {
                    const groupExercises = exercises.filter((ex) => ex.primaryMuscle === muscle);
                    const selectedInGroup = groupExercises.filter((ex) =>
                      selectedExIds.includes(ex.id)
                    ).length;
                    const hitTarget = selectedInGroup >= 3;

                    return (
                      <div
                        key={muscle}
                        className="rounded-2xl border border-neutral-800 bg-black/70 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-white">{muscle}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                hitTarget
                                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                  : 'bg-orange-500/15 text-orange-400 border border-orange-500/30'
                              }`}
                            >
                              {selectedInGroup} selecionado(s) {hitTarget ? '✓' : '· meta 3–4'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => autoSelectForMuscle(muscle, 4)}
                            className="px-2 py-1 rounded-lg bg-neutral-900 hover:bg-orange-500 text-[10px] font-bold text-orange-400 hover:text-black border border-neutral-800 transition-colors"
                          >
                            Marcar 4
                          </button>
                        </div>

                        <div className="space-y-1.5">
                          {groupExercises.map((ex) => {
                            const checked = selectedExIds.includes(ex.id);
                            const media = resolveExerciseMedia(ex.name);
                            return (
                              <button
                                key={ex.id}
                                type="button"
                                onClick={() => toggleBuilderEx(ex.id)}
                                className={`w-full text-left p-2 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                                  checked
                                    ? 'bg-orange-500/15 border-orange-500 text-white'
                                    : 'bg-neutral-950 border-neutral-800 text-neutral-300'
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  {media && (
                                    <img
                                      src={media.imgUrl}
                                      alt={ex.name}
                                      loading="lazy"
                                      className="w-10 h-10 rounded-lg object-contain bg-white p-0.5 shrink-0"
                                    />
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-bold truncate">{ex.name}</p>
                                    <p className="text-[10px] text-neutral-400 truncate">
                                      {ex.equipment}
                                    </p>
                                  </div>
                                </div>
                                <div
                                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                    checked
                                      ? 'bg-orange-500 border-orange-500 text-black'
                                      : 'border-neutral-700'
                                  }`}
                                >
                                  {checked && <CheckCircle2 className="w-3.5 h-3.5" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Optional Name to Save as Plan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-neutral-800">
                <div>
                  <label className="text-[11px] font-bold text-neutral-400">
                    Nome da Ficha (para salvar)
                  </label>
                  <input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder={`Ex: ${selectedMuscles.join(' + ') || 'Costas + Bíceps'}`}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-neutral-400">Título da Sessão</label>
                  <input
                    type="text"
                    value={dayTitle}
                    onChange={(e) => setDayTitle(e.target.value)}
                    placeholder="Ex: Treino de Hoje"
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-neutral-800 bg-black flex gap-2">
              <button
                type="button"
                disabled={selectedExIds.length === 0}
                onClick={handleStartBuilderNow}
                className="flex-1 py-3 rounded-2xl bg-orange-500 disabled:opacity-40 hover:bg-orange-400 text-black font-black text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                Iniciar Agora ({selectedExIds.length})
              </button>
              <button
                type="submit"
                disabled={!planName.trim() || selectedExIds.length === 0}
                className="px-4 py-3 rounded-2xl bg-neutral-900 disabled:opacity-40 hover:bg-neutral-800 text-white border border-neutral-700 font-bold text-xs transition-all"
              >
                Salvar Ficha
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

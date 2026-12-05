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
} from 'lucide-react';
import { Exercise, MuscleGroup, Student, WorkoutDay, WorkoutPlan } from '../types';

interface WorkoutsTabProps {
  plans: WorkoutPlan[];
  activePlan: WorkoutPlan;
  activeStudent: Student;
  exercises: Exercise[];
  onSelectPlan: (planId: string) => void;
  onStartWorkout: (planName: string, day: WorkoutDay) => void;
  onCreatePlan: (plan: WorkoutPlan) => void;
  onInspectExercise: (ex: Exercise) => void;
}

export const WorkoutsTab: React.FC<WorkoutsTabProps> = ({
  plans,
  activePlan,
  activeStudent,
  exercises,
  onSelectPlan,
  onStartWorkout,
  onCreatePlan,
  onInspectExercise,
}) => {
  const [expandedDayId, setExpandedDayId] = useState<string>(activePlan.days[0]?.id || '');
  const [showBuilder, setShowBuilder] = useState(false);

  const [planName, setPlanName] = useState('');
  const [dayTitle, setDayTitle] = useState('Meu Treino Personalizado');
  const [selectedExIds, setSelectedExIds] = useState<string[]>([]);

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const toggleBuilderEx = (id: string) => {
    setSelectedExIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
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

  return (
    <div className="space-y-5 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-white tracking-tight">
            Fichas de Treino
          </h1>
          <p className="text-xs text-neutral-400">
            Treino habilitado para {activeStudent.name} e modelos prontos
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

      {/* Student's Personalized Workout Card (Enabled by Trainer) */}
      <div className="p-4 rounded-3xl bg-neutral-950 border-2 border-orange-500 space-y-3 shadow-lg shadow-orange-500/10">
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
            {activeStudent.customWorkoutTitle}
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

      {/* Custom Plan Builder Modal */}
      {showBuilder && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm">
          <form
            onSubmit={handleSaveCustomPlan}
            className="w-full max-w-md max-h-[90vh] bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-black">
              <h3 className="text-sm font-black text-white">Criar Ficha Personalizada</h3>
              <button
                type="button"
                onClick={() => setShowBuilder(false)}
                className="p-1.5 rounded-full bg-neutral-900 text-neutral-300"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto p-4 space-y-3">
              <div>
                <label className="text-xs font-bold text-neutral-300">Nome da Ficha</label>
                <input
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  placeholder="Ex: Treino de Braços & Peito"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-300">Título da Sessão</label>
                <input
                  type="text"
                  value={dayTitle}
                  onChange={(e) => setDayTitle(e.target.value)}
                  placeholder="Ex: Treino A — Superiores"
                  className="mt-1 w-full px-3 py-2.5 rounded-xl bg-black border border-neutral-800 text-sm text-white focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-neutral-300">
                    Selecione os Exercícios
                  </label>
                  <span className="text-xs font-black text-orange-400">
                    {selectedExIds.length} selecionado(s)
                  </span>
                </div>
                <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                  {exercises.map((ex) => {
                    const checked = selectedExIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleBuilderEx(ex.id)}
                        className={`w-full text-left p-2.5 rounded-xl border flex items-center justify-between transition-colors ${
                          checked
                            ? 'bg-orange-500/15 border-orange-500 text-white'
                            : 'bg-black border-neutral-800 text-neutral-300'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="text-xs font-bold truncate">{ex.name}</p>
                          <p className="text-[10px] text-neutral-400 truncate">
                            {ex.primaryMuscle} • {ex.equipment}
                          </p>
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
            </div>

            <div className="p-4 border-t border-neutral-800 bg-black">
              <button
                type="submit"
                disabled={!planName.trim() || selectedExIds.length === 0}
                className="w-full py-3 rounded-2xl bg-orange-500 disabled:opacity-40 hover:bg-orange-400 text-black font-black text-sm transition-all"
              >
                Salvar e Ativar Ficha
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

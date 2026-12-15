import React, { useMemo, useState } from 'react';
import {
  X,
  Sparkles,
  ShieldAlert,
  Check,
  RefreshCw,
  Calendar,
  Dumbbell,
  SlidersHorizontal,
  HeartPulse,
} from 'lucide-react';
import {
  Exercise,
  InjuryArea,
  Student,
  StudentWorkoutSplit,
  WeekdayKey,
  WeeklySchedule,
  WorkoutSession,
} from '../types';
import {
  AI_GOAL_OPTIONS,
  AiEquipmentMode,
  AiGeneratedPlan,
  AiWorkoutGoal,
  analyzeStudentFeedback,
  detectStudentInjuryAreas,
  generateSmartWorkoutPlan,
} from '../utils/aiWorkoutGenerator';
import { INJURY_AREA_LABELS } from '../data/expandedExercises';

interface AiWorkoutModalProps {
  student: Student;
  exercises: Exercise[];
  studentSessions: WorkoutSession[];
  onApplyPlan: (splits: StudentWorkoutSplit[], weeklySchedule: WeeklySchedule) => void;
  onClose: () => void;
}

const WEEKDAY_SHORT: { key: WeekdayKey; label: string }[] = [
  { key: 'mon', label: 'Seg' },
  { key: 'tue', label: 'Ter' },
  { key: 'wed', label: 'Qua' },
  { key: 'thu', label: 'Qui' },
  { key: 'fri', label: 'Sex' },
  { key: 'sat', label: 'Sáb' },
  { key: 'sun', label: 'Dom' },
];

const ALL_INJURY_AREAS: InjuryArea[] = [
  'joelho',
  'ombro',
  'lombar',
  'punho',
  'pescoco',
  'tornozelo',
];

function inferInitialGoal(student: Student): AiWorkoutGoal {
  const g = (student.goal || '').toLowerCase();
  if (g.includes('emagrec') || g.includes('defin') || g.includes('sec')) return 'emagrecimento';
  if (g.includes('glut') || g.includes('glút') || g.includes('perna')) return 'gluteo_inferiores';
  if (g.includes('cross') || g.includes('condicion') || g.includes('funcional')) return 'crosstraining';
  if (g.includes('forç') || g.includes('forc')) return 'forca';
  if (g.includes('inici') || g.includes('adapt')) return 'adaptacao';
  return 'hipertrofia';
}

export const AiWorkoutModal: React.FC<AiWorkoutModalProps> = ({
  student,
  exercises,
  studentSessions,
  onApplyPlan,
  onClose,
}) => {
  const detectedInjuries = useMemo(() => detectStudentInjuryAreas(student), [student]);
  const feedbackAnalysis = useMemo(
    () => analyzeStudentFeedback(studentSessions),
    [studentSessions]
  );

  const [goal, setGoal] = useState<AiWorkoutGoal>(() => inferInitialGoal(student));
  const [level, setLevel] = useState<'Iniciante' | 'Intermediário' | 'Avançado'>(() => {
    if (student.anamnesis?.hasRecentSurgery || student.anamnesis?.hasHeartCondition) {
      return 'Iniciante';
    }
    return 'Intermediário';
  });
  const [daysPerWeek, setDaysPerWeek] = useState<2 | 3 | 4 | 5 | 6>(4);
  const [durationMinutes, setDurationMinutes] = useState<30 | 45 | 60 | 75>(60);
  const [equipmentMode, setEquipmentMode] = useState<AiEquipmentMode>('academia');
  const [injuryAreas, setInjuryAreas] = useState<InjuryArea[]>(detectedInjuries);
  const [applyDeload, setApplyDeload] = useState<boolean>(feedbackAnalysis.suggestDeload);
  const [trainerNote, setTrainerNote] = useState('');
  const [generated, setGenerated] = useState<AiGeneratedPlan | null>(null);
  const [variationSeed, setVariationSeed] = useState(0);

  const exerciseById = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  const toggleInjury = (area: InjuryArea) => {
    setInjuryAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const runGeneration = (seedOffset = 0) => {
    // Rotate catalog slice subtly when user clicks "Gerar outra variação"
    const rotated =
      seedOffset > 0
        ? [
            ...exercises.slice((seedOffset * 7) % exercises.length),
            ...exercises.slice(0, (seedOffset * 7) % exercises.length),
          ]
        : exercises;

    const plan = generateSmartWorkoutPlan(
      rotated,
      {
        goal,
        level,
        daysPerWeek,
        durationMinutes,
        equipmentMode,
        injuryAreas,
        applyDeloadFromFeedback: applyDeload,
        trainerNote,
      },
      student,
      studentSessions
    );
    setGenerated(plan);
  };

  const handleRegenerate = () => {
    const nextSeed = variationSeed + 1;
    setVariationSeed(nextSeed);
    runGeneration(nextSeed);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-2xl max-h-[85dvh] bg-neutral-950 border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800 bg-gradient-to-r from-orange-500/15 via-neutral-950 to-neutral-950">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-orange-500 text-black flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-black text-white truncate">
                  Gerador IA de Treinos
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black text-emerald-400">
                  100% Grátis
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate">
                Aluno: <strong className="text-white">{student.name}</strong> • Catálogo com {exercises.length} exercícios
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-300 hover:text-white shrink-0"
            aria-label="Fechar gerador IA"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!generated ? (
            <>
              {/* Auto-detected clinical context */}
              {(detectedInjuries.length > 0 || feedbackAnalysis.summary) && (
                <div className="rounded-2xl bg-orange-500/10 border border-orange-500/30 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-orange-400">
                    <HeartPulse className="w-4 h-4 shrink-0" />
                    Leitura Inteligente do Perfil do Aluno
                  </div>
                  {detectedInjuries.length > 0 && (
                    <p className="text-[11px] text-neutral-200">
                      • Restrições detectadas na anamnese/lesões:{' '}
                      <strong className="text-orange-300">
                        {detectedInjuries.map((i) => INJURY_AREA_LABELS[i]).join(', ')}
                      </strong>
                    </p>
                  )}
                  {feedbackAnalysis.summary && (
                    <p className="text-[11px] text-neutral-200">• {feedbackAnalysis.summary}</p>
                  )}
                </div>
              )}

              {/* Goal */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-orange-400" />
                  1. Objetivo Principal
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AI_GOAL_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGoal(opt.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        goal === opt.id
                          ? 'bg-orange-500 text-black border-orange-400'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-200 hover:border-neutral-700'
                      }`}
                    >
                      <div className="text-xs font-black leading-tight">{opt.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 leading-snug ${
                          goal === opt.id ? 'text-black/80 font-semibold' : 'text-neutral-500'
                        }`}
                      >
                        {opt.shortDesc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Level & Frequency */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                    2. Nível do Aluno
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Iniciante', 'Intermediário', 'Avançado'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        className={`py-2 rounded-xl text-[11px] font-bold border ${
                          level === lvl
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                    3. Dias por Semana
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {([2, 3, 4, 5, 6] as const).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDaysPerWeek(d)}
                        className={`py-2 rounded-xl text-xs font-black border ${
                          daysPerWeek === d
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                        }`}
                      >
                        {d}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Duration & Equipment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                    4. Duração por Sessão
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {([30, 45, 60, 75] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDurationMinutes(m)}
                        className={`py-2 rounded-xl text-xs font-black border ${
                          durationMinutes === m
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                    5. Equipamentos
                  </label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'academia' as const, label: 'Completa' },
                      { id: 'halteres_polia' as const, label: 'Halter/Polia' },
                      { id: 'casa' as const, label: 'Casa/Livre' },
                    ].map((eq) => (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => setEquipmentMode(eq.id)}
                        className={`py-2 rounded-xl text-[11px] font-bold border ${
                          equipmentMode === eq.id
                            ? 'bg-orange-500 text-black border-orange-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800'
                        }`}
                      >
                        {eq.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Injury protection chips */}
              <div className="space-y-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                  6. Proteção de Lesões / Restrições Articulares
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_INJURY_AREAS.map((area) => {
                    const active = injuryAreas.includes(area);
                    return (
                      <button
                        key={area}
                        type="button"
                        onClick={() => toggleInjury(area)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          active
                            ? 'bg-red-500/20 border-red-500/50 text-red-300'
                            : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {active ? '🛡️ ' : ''}
                        {INJURY_AREA_LABELS[area]}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Deload toggle */}
              <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-neutral-900 border border-neutral-800 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-white">
                    Modo Regenerativo / Deload (-20% volume)
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    Reduz séries e amplia descanso se o aluno relatou dor ou PSE muito alto.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={applyDeload}
                  onChange={(e) => setApplyDeload(e.target.checked)}
                  className="w-4 h-4 accent-orange-500"
                />
              </label>

              {/* Optional Trainer Note */}
              <div className="space-y-1">
                <label className="text-xs font-extrabold uppercase tracking-wider text-neutral-400">
                  Observação do Treinador (opcional)
                </label>
                <input
                  type="text"
                  value={trainerNote}
                  onChange={(e) => setTrainerNote(e.target.value)}
                  placeholder="Ex.: Foco em postura e cadência lenta na descida..."
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500"
                />
              </div>
            </>
          ) : (
            /* Generated Plan Preview */
            <div className="space-y-4">
              <div className="rounded-2xl bg-neutral-900 border border-orange-500/40 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black text-orange-400 uppercase tracking-wider">
                    {generated.splitSummary}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-neutral-950 border border-neutral-800 text-neutral-300">
                    {generated.splits.length} fichas • {generated.totalExercises} exercícios
                  </span>
                </div>
                <ul className="space-y-1 text-[11px] text-neutral-300">
                  {generated.rationale.map((line, i) => (
                    <li key={i}>• {line}</li>
                  ))}
                </ul>
                {generated.safetyNotes.length > 0 && (
                  <div className="pt-2 border-t border-neutral-800 space-y-1">
                    {generated.safetyNotes.map((note, i) => (
                      <div key={i} className="text-[11px] text-emerald-400 font-semibold">
                        🛡️ {note}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recurring Weekly Cycle Preview */}
              <div className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Calendar className="w-4 h-4 text-orange-400" />
                  Ciclo Semanal Recorrente Gerado (Seg–Dom)
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAY_SHORT.map(({ key, label }) => {
                    const splitId = generated.weeklySchedule[key];
                    const split =
                      splitId && splitId !== 'rest'
                        ? generated.splits.find((s) => s.id === splitId)
                        : undefined;
                    return (
                      <div
                        key={key}
                        className={`rounded-xl p-2 text-center border ${
                          split
                            ? 'bg-orange-500/15 border-orange-500/40'
                            : 'bg-neutral-950 border-neutral-800/80'
                        }`}
                      >
                        <div className="text-[10px] font-bold text-neutral-400">{label}</div>
                        <div
                          className={`text-xs font-black mt-0.5 ${
                            split ? 'text-orange-400' : 'text-neutral-600'
                          }`}
                        >
                          {split ? split.label : 'OFF'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Splits & Exercises Preview */}
              <div className="space-y-2.5">
                {generated.splits.map((sp) => (
                  <div
                    key={sp.id}
                    className="rounded-2xl bg-neutral-900 border border-neutral-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-7 h-7 rounded-lg bg-orange-500 text-black text-xs font-black flex items-center justify-center shrink-0">
                          {sp.label}
                        </span>
                        <span className="text-xs font-extrabold text-white truncate">
                          {sp.title}
                        </span>
                      </div>
                      <span className="text-[10px] text-neutral-400 shrink-0">
                        {sp.exercises.length} exerc.
                      </span>
                    </div>
                    <div className="divide-y divide-neutral-800/70">
                      {sp.exercises.map((t, idx) => {
                        const ex = exerciseById.get(t.exerciseId);
                        return (
                          <div
                            key={`${sp.id}-${t.exerciseId}-${idx}`}
                            className="py-1.5 flex items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <Dumbbell className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                              <span className="text-neutral-200 font-semibold truncate">
                                {ex?.name || t.exerciseId}
                              </span>
                            </div>
                            <span className="text-neutral-400 shrink-0 font-bold">
                              {t.sets}×{t.reps} • {t.restSeconds}s
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-neutral-800 bg-neutral-950 flex items-center gap-2">
          {!generated ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => runGeneration(0)}
                className="flex-1 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20"
              >
                <Sparkles className="w-4 h-4" />
                Gerar Treino Inteligente (IA)
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setGenerated(null)}
                className="px-3.5 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-neutral-300"
              >
                Ajustar
              </button>
              <button
                type="button"
                onClick={handleRegenerate}
                className="px-3.5 py-3 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-bold text-orange-400 flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Variar
              </button>
              <button
                type="button"
                onClick={() => {
                  onApplyPlan(generated.splits, generated.weeklySchedule);
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Aplicar Treino + Ciclo Semanal
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

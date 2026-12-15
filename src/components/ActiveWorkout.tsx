import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Check,
  Plus,
  Timer,
  Dumbbell,
  Trophy,
  Info,
  SkipForward,
  Trash2,
  StickyNote,
} from 'lucide-react';
import {
  AnatomyGender,
  CustomAnatomyModels,
  Exercise,
  LoggedExercise,
  LoggedSet,
  WorkoutDay,
  WorkoutFeeling,
  WorkoutSession,
} from '../types';
import { calculate1RM } from '../store/useAppStore';
import { ExerciseAnimation } from './ExerciseAnimation';

interface ActiveWorkoutProps {
  studentId: string;
  studentName: string;
  studentGender: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  planName: string;
  day: WorkoutDay;
  exercises: Exercise[];
  onFinish: (session: WorkoutSession) => void;
  onCancel: () => void;
}

function playBeep() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // ignore audio block
  }
}

export const ActiveWorkout: React.FC<ActiveWorkoutProps> = ({
  studentId,
  studentName,
  studentGender,
  customAnatomy,
  planName,
  day,
  exercises,
  onFinish,
  onCancel,
}) => {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));

  const [currentIdx, setCurrentIdx] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restRemaining, setRestRemaining] = useState(0);
  const [restTotal, setRestTotal] = useState(60);
  const [showTips, setShowTips] = useState(false);
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [feedbackRpe, setFeedbackRpe] = useState<number>(7);
  const [feedbackFeeling, setFeedbackFeeling] = useState<WorkoutFeeling>('otimo');
  const [feedbackNote, setFeedbackNote] = useState('');

  const [loggedExercises, setLoggedExercises] = useState<LoggedExercise[]>(() =>
    day.exercises.map((target) => ({
      exerciseId: target.exerciseId,
      sets: Array.from({ length: target.sets }, (_, i) => ({
        setNumber: i + 1,
        weightKg: target.targetWeightKg,
        reps: target.reps,
        completed: false,
        estimated1RM: calculate1RM(target.targetWeightKg, target.reps),
      })),
    }))
  );

  useEffect(() => {
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const prevRestRef = useRef(0);
  useEffect(() => {
    if (restRemaining <= 0) {
      if (prevRestRef.current > 0) {
        playBeep();
      }
      prevRestRef.current = 0;
      return;
    }
    prevRestRef.current = restRemaining;
    const t = setTimeout(() => setRestRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearTimeout(t);
  }, [restRemaining]);

  const currentLog = loggedExercises[currentIdx];
  const currentTarget = day.exercises[currentIdx];
  const currentEx = exerciseMap.get(currentLog.exerciseId);

  const updateSet = (setIdx: number, patch: Partial<LoggedSet>) => {
    setLoggedExercises((prev) =>
      prev.map((exLog, eIdx) => {
        if (eIdx !== currentIdx) return exLog;
        return {
          ...exLog,
          sets: exLog.sets.map((s, sIdx) => {
            if (sIdx !== setIdx) return s;
            const next = { ...s, ...patch };
            next.estimated1RM = calculate1RM(next.weightKg, next.reps);
            return next;
          }),
        };
      })
    );
  };

  const updateCurrentNote = (note: string) => {
    setLoggedExercises((prev) =>
      prev.map((exLog, eIdx) => (eIdx === currentIdx ? { ...exLog, note } : exLog))
    );
  };

  const toggleSetComplete = (setIdx: number) => {
    const targetSet = currentLog.sets[setIdx];
    const willComplete = !targetSet.completed;
    updateSet(setIdx, { completed: willComplete });
    if (willComplete) {
      const restSec = currentTarget?.restSeconds || currentEx?.defaultRestSeconds || 60;
      setRestTotal(restSec);
      setRestRemaining(restSec);
    }
  };

  const logNextUnfinishedSet = () => {
    const nextIdx = currentLog.sets.findIndex((s) => !s.completed);
    if (nextIdx !== -1) {
      toggleSetComplete(nextIdx);
    } else if (currentIdx < loggedExercises.length - 1) {
      setCurrentIdx((i) => i + 1);
      setRestRemaining(0);
    } else {
      setShowSummary(true);
    }
  };

  const addSetRow = () => {
    setLoggedExercises((prev) =>
      prev.map((exLog, eIdx) => {
        if (eIdx !== currentIdx) return exLog;
        const last = exLog.sets[exLog.sets.length - 1];
        const nextSet: LoggedSet = {
          setNumber: exLog.sets.length + 1,
          weightKg: last ? last.weightKg : 20,
          reps: last ? last.reps : 10,
          completed: false,
          estimated1RM: last ? last.estimated1RM : calculate1RM(20, 10),
        };
        return { ...exLog, sets: [...exLog.sets, nextSet] };
      })
    );
  };

  const removeSetRow = (setIdx: number) => {
    if (currentLog.sets.length <= 1) return;
    setLoggedExercises((prev) =>
      prev.map((exLog, eIdx) => {
        if (eIdx !== currentIdx) return exLog;
        const remaining = exLog.sets
          .filter((_, i) => i !== setIdx)
          .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
        return { ...exLog, sets: remaining };
      })
    );
  };

  const totalCompletedSets = loggedExercises.reduce(
    (acc, ex) => acc + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSets = loggedExercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const totalVolumeKg = loggedExercises.reduce(
    (acc, ex) =>
      acc +
      ex.sets
        .filter((s) => s.completed)
        .reduce((sum, s) => sum + Math.max(1, s.weightKg) * s.reps, 0),
    0
  );

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleConfirmFinish = () => {
    const session: WorkoutSession = {
      id: `session-${Date.now()}`,
      studentId,
      dateISO: new Date().toISOString(),
      planName,
      dayTitle: day.title,
      durationSeconds: Math.max(60, elapsedSec),
      totalVolumeKg: Math.round(totalVolumeKg),
      exercises: loggedExercises,
      rpe: feedbackRpe,
      feeling: feedbackFeeling,
      feedbackNote: feedbackNote.trim() || undefined,
    };
    onFinish(session);
  };

  const bestCurrent1RM = Math.max(0, ...currentLog.sets.map((s) => s.estimated1RM));
  const allCurrentDone = currentLog.sets.every((s) => s.completed);

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col max-w-md mx-auto h-[100dvh] pt-safe">
      {/* Top Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-b border-neutral-800 bg-neutral-950">
        <button
          type="button"
          onClick={onCancel}
          className="p-1.5 -ml-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
            {studentName}
          </p>
          <p className="text-xs font-bold text-white truncate max-w-[180px]">{day.title}</p>
          <p className="text-[11px] font-mono text-neutral-400">
            {formatTime(elapsedSec)} • {totalCompletedSets}/{totalSets} séries
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSummary(true)}
          className="px-3 py-1.5 rounded-xl bg-white hover:bg-orange-500 text-black text-xs font-black transition-colors"
        >
          Finalizar
        </button>
      </div>

      {/* Horizontal Exercise Switcher */}
      <div className="flex items-center gap-1.5 px-3 py-2 overflow-x-auto no-scrollbar border-b border-neutral-900 bg-black">
        {loggedExercises.map((exLog, idx) => {
          const ex = exerciseMap.get(exLog.exerciseId);
          const done = exLog.sets.every((s) => s.completed);
          const active = idx === currentIdx;
          return (
            <button
              key={`${exLog.exerciseId}-${idx}`}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                active
                  ? 'bg-orange-500 border-orange-400 text-black'
                  : done
                  ? 'bg-white/10 border-white/40 text-white'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400'
              }`}
            >
              {done && <Check className="w-3 h-3 stroke-[3]" />}
              <span className="max-w-[130px] truncate">{ex?.name || 'Exercício'}</span>
            </button>
          );
        })}
      </div>

      {/* Main Scrollable Workout Body */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
        {currentEx && (
          <>
            <ExerciseAnimation
              animationType={currentEx.animationType}
              primaryMuscle={currentEx.primaryMuscle}
              gender={studentGender}
              customAnatomy={customAnatomy}
              exerciseName={currentEx.name}
              showControls
            />

            {/* Title + Equipment + 1RM Strip */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="text-base font-black text-white leading-tight">
                  {currentEx.name}
                </h2>
                <p className="text-xs text-orange-400 font-semibold mt-0.5 flex items-center gap-1">
                  <Dumbbell className="w-3.5 h-3.5 shrink-0" />
                  {currentEx.equipment}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] text-neutral-500 uppercase font-bold">1RM Est.</p>
                <p className="text-sm font-black text-orange-400">{bestCurrent1RM} kg</p>
              </div>
            </div>

            {/* Collapsible Machine Setup & Form Tips */}
            <button
              type="button"
              onClick={() => setShowTips((v) => !v)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-orange-400 font-bold"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5" />
                Ajuste do aparelho e dicas de postura
              </span>
              <span className="text-white">{showTips ? 'Ocultar' : 'Ver'}</span>
            </button>

            {showTips && (
              <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-1.5 text-xs text-neutral-300">
                <p>
                  <strong className="text-orange-400">Aparelho:</strong> {currentEx.machineSetup}
                </p>
                <p>
                  <strong className="text-white">Respiração:</strong> {currentEx.breathing}
                </p>
                {currentEx.tips[0] && (
                  <p>
                    <strong className="text-orange-400">Dica:</strong> {currentEx.tips[0]}
                  </p>
                )}
              </div>
            )}

            {/* Rest Timer Banner */}
            {restRemaining > 0 && (
              <div className="p-3 rounded-2xl bg-orange-500/15 border border-orange-500 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4 text-orange-500 animate-pulse" />
                    <span className="text-xs font-black text-orange-400">Descanso Ativo</span>
                  </div>
                  <span className="text-base font-mono font-black text-white">
                    {formatTime(restRemaining)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setRestRemaining((r) => Math.max(0, r - 15))}
                      className="px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[11px] font-bold text-white"
                    >
                      -15s
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestRemaining((r) => r + 15)}
                      className="px-2 py-1 rounded-lg bg-black border border-neutral-800 text-[11px] font-bold text-white"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestRemaining(0)}
                      className="p-1.5 rounded-lg bg-black border border-neutral-800 text-white hover:text-orange-400"
                      title="Pular descanso"
                    >
                      <SkipForward className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="h-1.5 w-full rounded-full bg-black overflow-hidden">
                  <div
                    className="h-full bg-orange-500 transition-all duration-1000"
                    style={{ width: `${Math.min(100, (restRemaining / restTotal) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Session Note Box (JEFIT style) */}
            {showNoteBox && (
              <div className="p-3 rounded-2xl bg-neutral-950 border border-orange-500/40 space-y-1.5">
                <label className="text-[11px] font-bold text-orange-400">
                  Anotação para este exercício (pino do banco, postura, sensação):
                </label>
                <textarea
                  rows={2}
                  value={currentLog.note || ''}
                  onChange={(e) => updateCurrentNote(e.target.value)}
                  placeholder="Ex: Banco no furo 4, pegada média, subir carga na próxima..."
                  className="w-full px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
            )}

            {/* Sets Logger Table */}
            <div className="rounded-2xl bg-neutral-950 border border-neutral-800 overflow-hidden">
              <div className="grid grid-cols-12 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 border-b border-neutral-900">
                <span className="col-span-2 text-center">Série</span>
                <span className="col-span-3 text-center">Carga (kg)</span>
                <span className="col-span-3 text-center">Reps</span>
                <span className="col-span-2 text-center">1RM</span>
                <span className="col-span-2 text-center">OK</span>
              </div>

              <div className="divide-y divide-neutral-900">
                {currentLog.sets.map((s, sIdx) => (
                  <div
                    key={s.setNumber}
                    className={`grid grid-cols-12 items-center px-3 py-2.5 transition-colors ${
                      s.completed ? 'bg-orange-500/15' : ''
                    }`}
                  >
                    <div className="col-span-2 flex items-center justify-center">
                      <span className="w-6 h-6 rounded-lg bg-neutral-900 border border-neutral-800 text-xs font-bold text-white flex items-center justify-center">
                        {s.setNumber}
                      </span>
                    </div>

                    <div className="col-span-3 px-1">
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={s.weightKg}
                        onChange={(e) =>
                          updateSet(sIdx, {
                            weightKg: Math.max(0, parseFloat(e.target.value) || 0),
                          })
                        }
                        className="w-full py-1.5 text-center rounded-xl bg-black border border-neutral-800 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <div className="col-span-3 px-1">
                      <input
                        type="number"
                        min={1}
                        value={s.reps}
                        onChange={(e) =>
                          updateSet(sIdx, {
                            reps: Math.max(1, parseInt(e.target.value, 10) || 1),
                          })
                        }
                        className="w-full py-1.5 text-center rounded-xl bg-black border border-neutral-800 text-sm font-bold text-white focus:outline-none focus:border-orange-500"
                      />
                    </div>

                    <div className="col-span-2 text-center text-xs font-semibold text-neutral-400">
                      {s.estimated1RM}
                    </div>

                    <div className="col-span-2 flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => toggleSetComplete(sIdx)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                          s.completed
                            ? 'bg-orange-500 text-black shadow-md shadow-orange-500/30'
                            : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:border-orange-500'
                        }`}
                        aria-label={`Marcar série ${s.setNumber}`}
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>
                      {currentLog.sets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSetRow(sIdx)}
                          className="p-1 text-neutral-600 hover:text-orange-500"
                          title="Remover série"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={addSetRow}
                className="w-full py-2.5 text-xs font-bold text-orange-400 hover:bg-neutral-900 flex items-center justify-center gap-1 border-t border-neutral-900 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Adicionar Série
              </button>
            </div>
          </>
        )}
      </div>

      {/* Bottom Primary Action Button + Notes Shortcut (JEFIT style) */}
      <div className="p-4 border-t border-neutral-800 bg-neutral-950 pb-safe flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowNoteBox((v) => !v)}
          className={`p-3.5 rounded-2xl border transition-colors shrink-0 ${
            showNoteBox || currentLog.note
              ? 'bg-orange-500/20 border-orange-500 text-orange-400'
              : 'bg-black border-neutral-800 text-neutral-400 hover:text-white'
          }`}
          title="Adicionar nota ao exercício"
        >
          <StickyNote className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={logNextUnfinishedSet}
          className="flex-1 py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-[0.99] text-black font-black text-sm tracking-wide shadow-lg shadow-orange-500/25 transition-all"
        >
          {!allCurrentDone
            ? 'REGISTRAR SÉRIE & DESCANSAR'
            : currentIdx < loggedExercises.length - 1
            ? 'PRÓXIMO EXERCÍCIO →'
            : 'CONCLUIR TREINO'}
        </button>
      </div>

      {/* Finish Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-3xl bg-neutral-950 border border-neutral-800 p-5 space-y-4 shadow-2xl">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-orange-500 text-black flex items-center justify-center mx-auto mb-2.5">
                <Trophy className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-white">Excelente Treino!</h3>
              <p className="text-xs text-orange-400 font-bold mt-0.5">{studentName}</p>
              <p className="text-xs text-neutral-400">{day.title}</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-2xl bg-black border border-neutral-800 text-center">
                <p className="text-[10px] text-neutral-500">Tempo</p>
                <p className="text-sm font-black text-white">{formatTime(elapsedSec)}</p>
              </div>
              <div className="p-3 rounded-2xl bg-black border border-neutral-800 text-center">
                <p className="text-[10px] text-neutral-500">Séries</p>
                <p className="text-sm font-black text-white">
                  {totalCompletedSets}/{totalSets}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-black border border-neutral-800 text-center">
                <p className="text-[10px] text-neutral-500">Volume</p>
                <p className="text-sm font-black text-orange-400">
                  {totalVolumeKg.toLocaleString('pt-BR')} kg
                </p>
              </div>
            </div>

            {/* Post-Workout Student Feedback (PSE 1-10 + Feeling + Comment) */}
            <div className="p-3 rounded-2xl bg-black border border-neutral-800 space-y-3 text-left">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-orange-400 mb-1.5">
                  Como você se sentiu?
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['otimo', 'Ótimo'],
                      ['normal', 'Normal'],
                      ['cansado', 'Cansado'],
                      ['dor', 'Senti Dor'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFeedbackFeeling(key)}
                      className={`py-1.5 px-1 rounded-xl text-[10px] font-black border transition-all ${
                        feedbackFeeling === key
                          ? key === 'dor'
                            ? 'bg-red-500 text-white border-red-400'
                            : 'bg-orange-500 text-black border-orange-400'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] mb-1.5">
                  <span className="font-black uppercase tracking-wider text-orange-400">
                    Nível de Esforço (PSE)
                  </span>
                  <span className="font-black text-white">
                    {feedbackRpe}/10 •{' '}
                    {feedbackRpe <= 3
                      ? 'Leve'
                      : feedbackRpe <= 6
                      ? 'Moderado'
                      : feedbackRpe <= 8
                      ? 'Intenso'
                      : 'Máximo'}
                  </span>
                </div>
                <div className="grid grid-cols-10 gap-1">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setFeedbackRpe(n)}
                      className={`py-1.5 rounded-lg text-[10px] font-black border transition-all ${
                        feedbackRpe === n
                          ? 'bg-orange-500 text-black border-orange-400'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-neutral-400 block mb-1">
                  Feedback para seu Treinador (opcional)
                </label>
                <textarea
                  rows={2}
                  value={feedbackNote}
                  onChange={(e) => setFeedbackNote(e.target.value)}
                  placeholder="Ex: Treino pegou bem! Posso subir carga no Leg Press..."
                  className="w-full px-2.5 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-white resize-none focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowSummary(false)}
                className="flex-1 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-white font-bold text-xs"
              >
                Continuar
              </button>
              <button
                type="button"
                onClick={handleConfirmFinish}
                className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-black font-black text-xs"
              >
                Salvar Treino
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

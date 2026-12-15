import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Star,
  Wrench,
  Wind,
  CheckCircle2,
  AlertTriangle,
  Target,
  Dumbbell,
  Play,
  Plus,
  Check,
  Camera,
  Trash2,
  TrendingUp,
  History,
  BookOpen,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { AnatomyGender, CustomAnatomyModels, Exercise, LoggedSet } from '../types';
import {
  getExerciseInjuryCautions,
  getFreeExerciseVideoUrl,
  getYoutubeEmbedUrl,
  getYoutubeWatchUrl,
  INJURY_AREA_LABELS,
} from '../data/expandedExercises';
import { uploadExerciseMediaToCloud } from '../lib/supabase';
import { ExerciseAnimation } from './ExerciseAnimation';
import { MuscleAvatar } from './MuscleAvatar';

interface ExerciseHistoryEntry {
  dateISO: string;
  best1RM: number;
  maxWeight: number;
  sets: LoggedSet[];
  note?: string;
}

interface ExerciseDetailModalProps {
  exercise: Exercise;
  isFavorite: boolean;
  best1RM: number;
  goalKg: number;
  history: ExerciseHistoryEntry[];
  isTrainerMode: boolean;
  activeStudentName: string;
  activeStudentGender: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  isEnabledForStudent: boolean;
  onToggleForStudent: () => void;
  onToggleFavorite: () => void;
  onUpdateGoal: (kg: number) => void;
  onUpdateMedia: (url: string | undefined, type: 'image' | 'video' | undefined) => void;
  onUpdateYoutubeUrl?: (url: string | undefined) => void;
  allowYoutubeEmbedForStudent?: boolean;
  allowYoutubeSearchForStudent?: boolean;
  onQuickTrain: (exercise: Exercise) => void;
  onClose: () => void;
}

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  isFavorite,
  best1RM,
  goalKg,
  history,
  isTrainerMode,
  activeStudentName,
  activeStudentGender,
  customAnatomy,
  isEnabledForStudent,
  onToggleForStudent,
  onToggleFavorite,
  onUpdateGoal,
  onUpdateMedia,
  onUpdateYoutubeUrl,
  allowYoutubeEmbedForStudent = false,
  allowYoutubeSearchForStudent = false,
  onQuickTrain,
  onClose,
}) => {
  const [tab, setTab] = useState<'guide' | 'chart' | 'history'>('guide');
  const [mediaView, setMediaView] = useState<'real' | 'anim'>(
    exercise.customMediaUrl ? 'real' : 'anim'
  );
  const [youtubeInput, setYoutubeInput] = useState(exercise.youtubeUrl || '');
  const [youtubeSavedMsg, setYoutubeSavedMsg] = useState<string | null>(null);
  useEffect(() => {
    setYoutubeInput(exercise.youtubeUrl || '');
  }, [exercise.id, exercise.youtubeUrl]);
  const embedUrl = getYoutubeEmbedUrl(exercise.youtubeUrl);
  const watchUrl = getYoutubeWatchUrl(exercise.youtubeUrl);
  const canSeeYoutubeEmbed = isTrainerMode || allowYoutubeEmbedForStudent;
  const canSeeYoutubeSearch = isTrainerMode || allowYoutubeSearchForStudent;

  const handleSaveYoutubeUrl = () => {
    if (!onUpdateYoutubeUrl) return;
    const trimmed = youtubeInput.trim();
    if (trimmed && !getYoutubeEmbedUrl(trimmed)) {
      setYoutubeSavedMsg('Link inválido. Cole uma URL do YouTube (ex: youtube.com/watch?v=... ou youtu.be/...).');
      return;
    }
    onUpdateYoutubeUrl(trimmed || undefined);
    setYoutubeSavedMsg(trimmed ? 'Vídeo salvo! Player embutido ativado acima.' : 'Vídeo removido.');
    setTimeout(() => setYoutubeSavedMsg(null), 3000);
  };
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(String(goalKg || exercise.defaultWeightKg + 15));
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const saveGoal = () => {
    const val = parseFloat(goalInput);
    if (!isNaN(val) && val > 0) {
      onUpdateGoal(val);
    }
    setEditingGoal(false);
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');

    const cloudUrl = await uploadExerciseMediaToCloud(file, exercise.id);
    if (cloudUrl) {
      onUpdateMedia(cloudUrl, isVideo ? 'video' : 'image');
      setMediaView('real');
      return;
    }

    if (isVideo) {
      const objUrl = URL.createObjectURL(file);
      onUpdateMedia(objUrl, 'video');
      setMediaView('real');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        onUpdateMedia(dataUrl, 'image');
        setMediaView('real');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const progressPct =
    goalKg > 0 && best1RM > 0 ? Math.min(100, Math.round((best1RM / goalKg) * 100)) : 0;

  // Prepare chronological 1RM chart points (oldest -> newest left-to-right)
  const chartPoints = [...history].sort(
    (a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime()
  );
  const sortedHistoryDesc = [...history].sort(
    (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );
  const values = chartPoints.map((p) => p.best1RM);
  const minVal = values.length ? Math.min(...values) : 0;
  const maxVal = values.length ? Math.max(...values, goalKg || 0) : goalKg || 100;
  const chartMin = Math.max(0, Math.floor(minVal * 0.85));
  const chartMax = Math.max(chartMin + 10, Math.ceil(maxVal * 1.1));

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm">
      <div className="w-full max-w-md max-h-[85dvh] bg-black border border-neutral-800 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-neutral-800 bg-neutral-950">
          <div className="min-w-0 pr-2">
            <h2 className="text-base font-black text-white truncate">{exercise.name}</h2>
            <p className="text-[11px] text-neutral-400 truncate">{exercise.englishName}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleFavorite}
              className={`p-2 rounded-full border transition-colors ${
                isFavorite
                  ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
              }`}
              aria-label="Favoritar exercício"
            >
              <Star className={`w-4 h-4 ${isFavorite ? 'fill-orange-500 text-orange-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* JEFIT-style Sub-Tabs: Guia | Gráfico 1RM | Histórico */}
        <div className="grid grid-cols-3 gap-1 p-1.5 bg-neutral-950 border-b border-neutral-900">
          {[
            { id: 'guide' as const, label: 'Guia', icon: BookOpen },
            { id: 'chart' as const, label: 'Gráfico 1RM', icon: TrendingUp },
            { id: 'history' as const, label: `Histórico (${history.length})`, icon: History },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-4 py-4 space-y-4">
          {tab === 'guide' && (
            <>
              {/* Media Switcher if real photo/video is attached */}
              {exercise.customMediaUrl && (
                <div className="flex items-center justify-between">
                  <div className="inline-flex p-0.5 rounded-xl bg-neutral-950 border border-neutral-800">
                    <button
                      type="button"
                      onClick={() => setMediaView('real')}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                        mediaView === 'real' ? 'bg-orange-500 text-black' : 'text-neutral-400'
                      }`}
                    >
                      Aparelho Real
                    </button>
                    <button
                      type="button"
                      onClick={() => setMediaView('anim')}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                        mediaView === 'anim' ? 'bg-orange-500 text-black' : 'text-neutral-400'
                      }`}
                    >
                      Animação
                    </button>
                  </div>
                  {isTrainerMode && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateMedia(undefined, undefined);
                        setMediaView('anim');
                      }}
                      className="text-[11px] font-bold text-neutral-400 hover:text-orange-400 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Remover mídia
                    </button>
                  )}
                </div>
              )}

              {/* Real Uploaded Photo/Video OR Animated Demo */}
              {exercise.customMediaUrl && mediaView === 'real' ? (
                <div className="relative rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-800">
                  {exercise.customMediaType === 'video' ? (
                    <video
                      src={exercise.customMediaUrl}
                      controls
                      loop
                      playsInline
                      className="w-full h-52 object-cover bg-black"
                    />
                  ) : (
                    <img
                      src={exercise.customMediaUrl}
                      alt={exercise.equipment}
                      className="w-full h-52 object-cover"
                    />
                  )}
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-orange-500 text-black">
                    Mídia da Academia
                  </span>
                </div>
              ) : (
                <ExerciseAnimation
                  animationType={exercise.animationType}
                  primaryMuscle={exercise.primaryMuscle}
                  gender={activeStudentGender}
                  customAnatomy={customAnatomy}
                  exerciseName={exercise.name}
                  showControls
                />
              )}

              {/* Embedded YouTube Player (visible to Trainer/Owner/Dev, or to Student only when enabled by Owner) */}
              {embedUrl && canSeeYoutubeEmbed && (
                <div className="rounded-2xl overflow-hidden border border-red-500/30 bg-black">
                  <div className="px-3 py-1.5 bg-neutral-950 border-b border-neutral-800 flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-[10px] font-black uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                      <Play className="w-3 h-3 fill-current" />
                      Vídeo Demonstrativo (YouTube Embutido)
                    </span>
                    <div className="flex items-center gap-1.5">
                      {isTrainerMode && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            allowYoutubeEmbedForStudent
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-neutral-800 text-neutral-400'
                          }`}
                        >
                          {allowYoutubeEmbedForStudent
                            ? 'Visível p/ aluno'
                            : 'Oculto p/ aluno (habilitar no Gestor)'}
                        </span>
                      )}
                      {watchUrl && (
                        <a
                          href={watchUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 hover:bg-red-500/25 flex items-center gap-1"
                        >
                          Abrir
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="aspect-video w-full bg-black">
                    <iframe
                      key={embedUrl}
                      src={embedUrl}
                      title={`Vídeo ${exercise.name}`}
                      className="w-full h-full border-0"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Free YouTube Demonstration Lookup (visible to Trainer/Owner/Dev, or to Student only when enabled by Owner) */}
              <div className="flex flex-col gap-2">
                {canSeeYoutubeSearch && (
                  <a
                    href={getFreeExerciseVideoUrl(exercise)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-xs font-bold text-red-300 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Ver vídeo demonstrativo no YouTube (Grátis)
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                )}

                {(() => {
                  const cautions = getExerciseInjuryCautions(exercise);
                  if (cautions.length === 0) return null;
                  return (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-[11px] text-amber-200">
                      <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>
                        <strong>Cuidados articulares:</strong> adaptar em caso de lesão em{' '}
                        {cautions.map((c) => INJURY_AREA_LABELS[c]).join(', ')}.
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Trainer/Owner YouTube Embed URL Editor */}
              {isTrainerMode && onUpdateYoutubeUrl && (
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-black text-white">
                      Link do YouTube (Vídeo Embutido)
                    </span>
                    <span className="text-[10px] text-neutral-500">
                      Treinador / Gestor
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={youtubeInput}
                      onChange={(e) => setYoutubeInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveYoutubeUrl();
                        }
                      }}
                      placeholder="Cole o link do YouTube (ex: https://youtu.be/...)"
                      className="flex-1 min-w-0 px-2.5 py-2 rounded-xl bg-black border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500"
                    />
                    <button
                      type="button"
                      onClick={handleSaveYoutubeUrl}
                      className="px-3 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-black shrink-0"
                    >
                      Salvar
                    </button>
                    {exercise.youtubeUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setYoutubeInput('');
                          onUpdateYoutubeUrl(undefined);
                          setYoutubeSavedMsg('Vídeo removido.');
                          setTimeout(() => setYoutubeSavedMsg(null), 2500);
                        }}
                        className="p-2 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-red-400 shrink-0"
                        title="Remover link do YouTube"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {youtubeSavedMsg && (
                    <p className="text-[10px] font-bold text-orange-400">{youtubeSavedMsg}</p>
                  )}
                  <p className="text-[10px] text-neutral-500 leading-snug">
                    Para este vídeo (ou o botão de busca) aparecer na tela do aluno, habilite no perfil do aluno dentro do <strong className="text-neutral-300">Painel do Gestor</strong>.
                  </p>
                </div>
              )}

              {/* Trainer Upload Real Machine Photo/Video Button */}
              {isTrainerMode && (
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileSelected}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-2.5 px-3 rounded-xl bg-neutral-950 hover:bg-neutral-900 border border-dashed border-neutral-700 hover:border-orange-500 text-xs font-bold text-neutral-200 flex items-center justify-center gap-2 transition-colors"
                  >
                    <Camera className="w-4 h-4 text-orange-500" />
                    {exercise.customMediaUrl
                      ? 'Trocar Foto / Vídeo do Aparelho Real'
                      : 'Anexar Foto ou Vídeo Real do Aparelho da Academia'}
                  </button>
                </div>
              )}

              {/* Trainer Quick-Enable Banner */}
              {isTrainerMode && (
                <button
                  type="button"
                  onClick={onToggleForStudent}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between transition-all ${
                    isEnabledForStudent
                      ? 'bg-orange-500/15 border-orange-500 text-white'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-200 hover:border-orange-500/50'
                  }`}
                >
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-orange-400">
                      Treino de {activeStudentName}
                    </p>
                    <p className="text-xs font-bold mt-0.5">
                      {isEnabledForStudent
                        ? 'Habilitado na ficha do aluno'
                        : 'Toque para habilitar para este aluno'}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 ${
                      isEnabledForStudent ? 'bg-orange-500 text-black' : 'bg-white text-black'
                    }`}
                  >
                    {isEnabledForStudent ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" /> Ativo
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 stroke-[3]" /> Habilitar
                      </>
                    )}
                  </span>
                </button>
              )}

              {/* 1RM / Goal bar */}
              <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-orange-500/15 text-orange-500">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[11px] text-neutral-400 font-medium">1RM Estimado / Meta</p>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold text-white">
                        {best1RM > 0 ? `${best1RM} kg` : '--'}
                      </span>
                      <span className="text-xs text-neutral-500">/</span>
                      {editingGoal ? (
                        <div className="inline-flex items-center gap-1">
                          <input
                            type="number"
                            value={goalInput}
                            onChange={(e) => setGoalInput(e.target.value)}
                            className="w-14 px-1.5 py-0.5 text-xs bg-black border border-orange-500 rounded text-white"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={saveGoal}
                            className="text-[11px] font-bold text-orange-400 hover:underline"
                          >
                            OK
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setEditingGoal(true)}
                          className="text-sm font-bold text-orange-400 hover:underline"
                        >
                          {goalKg > 0 ? `${goalKg} kg` : 'Definir meta'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                {progressPct > 0 && (
                  <span className="text-xs font-black px-2.5 py-1 rounded-full bg-orange-500 text-black">
                    {progressPct}%
                  </span>
                )}
              </div>

              {/* Equipment & Setup */}
              <div className="p-3.5 rounded-2xl bg-neutral-950 border border-orange-500/40 space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-orange-500 text-black">
                    <Dumbbell className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                      Aparelho Indicado na Academia
                    </p>
                    <p className="text-sm font-bold text-white">{exercise.equipment}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2 pt-1.5 border-t border-neutral-800">
                  <Wrench className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    <span className="font-bold text-white">Como ajustar: </span>
                    {exercise.machineSetup}
                  </p>
                </div>
              </div>

              {/* Target Muscles Card */}
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800">
                <div className="shrink-0 bg-black rounded-xl p-1 border border-neutral-800">
                  <MuscleAvatar
                    muscle={exercise.primaryMuscle}
                    gender={activeStudentGender}
                    customAnatomy={customAnatomy}
                    size={64}
                    active
                  />
                </div>
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-neutral-400">Músculo Principal:</span>
                    <span className="px-2 py-0.5 rounded-md text-xs font-black bg-orange-500 text-black">
                      {exercise.primaryMuscle}
                    </span>
                  </div>
                  {exercise.secondaryMuscles.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[11px] text-neutral-400">Secundários:</span>
                      {exercise.secondaryMuscles.map((m) => (
                        <span
                          key={m}
                          className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-neutral-900 text-neutral-200 border border-neutral-800"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400">
                    <span>
                      Nível: <strong className="text-white">{exercise.difficulty}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Sugestão:{' '}
                      <strong className="text-white">
                        {exercise.defaultSets}x{exercise.defaultReps}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* Step-by-step Execution */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-orange-500" />
                  Como Executar Passo a Passo
                </h3>
                <ol className="space-y-2">
                  {exercise.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-neutral-950 border border-neutral-800"
                    >
                      <span className="w-5 h-5 rounded-full bg-orange-500 text-black text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <p className="text-xs text-neutral-200 leading-relaxed">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Breathing & Tips */}
              <div className="grid grid-cols-1 gap-2.5">
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-start gap-2.5">
                  <Wind className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] font-bold text-white">Respiração Correta</p>
                    <p className="text-xs text-neutral-300 mt-0.5">{exercise.breathing}</p>
                  </div>
                </div>

                {exercise.tips.length > 0 && (
                  <div className="p-3 rounded-xl bg-neutral-950 border border-orange-500/30 flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold text-orange-400">Dicas do Treinador</p>
                      <ul className="mt-1 space-y-1">
                        {exercise.tips.map((tip, i) => (
                          <li key={i} className="text-xs text-neutral-300 leading-relaxed">
                            • {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {tab === 'chart' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
                  <p className="text-[10px] text-neutral-500 font-bold uppercase">Mínimo</p>
                  <p className="text-sm font-black text-white mt-0.5">
                    {values.length ? `${minVal} kg` : '--'}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-neutral-950 border border-orange-500/50 text-center">
                  <p className="text-[10px] text-orange-400 font-bold uppercase">Recorde 1RM</p>
                  <p className="text-sm font-black text-orange-400 mt-0.5">
                    {best1RM > 0 ? `${best1RM} kg` : '--'}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-neutral-950 border border-neutral-800 text-center">
                  <p className="text-[10px] text-neutral-500 font-bold uppercase">Meta</p>
                  <p className="text-sm font-black text-white mt-0.5">
                    {goalKg > 0 ? `${goalKg} kg` : '--'}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-white">Evolução de 1RM — {activeStudentName}</p>
                  <span className="text-[10px] text-orange-400 font-bold">kg estimados</span>
                </div>

                {chartPoints.length > 0 ? (
                  <svg viewBox="0 0 300 150" className="w-full h-40 overflow-visible">
                    {/* Horizontal guide lines */}
                    {[0, 0.5, 1].map((ratio, i) => {
                      const y = 125 - ratio * 105;
                      const labelVal = Math.round(chartMin + ratio * (chartMax - chartMin));
                      return (
                        <g key={i}>
                          <line x1="28" y1={y} x2="290" y2={y} stroke="#262626" strokeWidth="1" />
                          <text x="0" y={y + 3} fill="#737373" fontSize="9" fontWeight="600">
                            {labelVal}
                          </text>
                        </g>
                      );
                    })}

                    {/* Goal dashed line */}
                    {goalKg > 0 && (
                      <g>
                        <line
                          x1="28"
                          y1={
                            125 -
                            ((Math.min(chartMax, Math.max(chartMin, goalKg)) - chartMin) /
                              (chartMax - chartMin)) *
                              105
                          }
                          x2="290"
                          y2={
                            125 -
                            ((Math.min(chartMax, Math.max(chartMin, goalKg)) - chartMin) /
                              (chartMax - chartMin)) *
                              105
                          }
                          stroke="#FFFFFF"
                          strokeOpacity="0.6"
                          strokeDasharray="4 3"
                          strokeWidth="1.2"
                        />
                      </g>
                    )}

                    {/* Polyline */}
                    {chartPoints.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#FF6B00"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        points={chartPoints
                          .map((pt, idx) => {
                            const x =
                              36 +
                              (idx / Math.max(1, chartPoints.length - 1)) * 244;
                            const y =
                              125 -
                              ((pt.best1RM - chartMin) / (chartMax - chartMin)) * 105;
                            return `${x},${y}`;
                          })
                          .join(' ')}
                      />
                    )}

                    {/* Data Dots + Labels */}
                    {chartPoints.map((pt, idx) => {
                      const x =
                        chartPoints.length === 1
                          ? 160
                          : 36 + (idx / (chartPoints.length - 1)) * 244;
                      const y =
                        125 - ((pt.best1RM - chartMin) / (chartMax - chartMin)) * 105;
                      const d = new Date(pt.dateISO);
                      return (
                        <g key={pt.dateISO + idx}>
                          <circle cx={x} cy={y} r="5" fill="#000000" stroke="#FF6B00" strokeWidth="2.5" />
                          <text
                            x={x}
                            y={y - 10}
                            textAnchor="middle"
                            fill="#FFFFFF"
                            fontSize="9"
                            fontWeight="800"
                          >
                            {pt.best1RM}
                          </text>
                          <text
                            x={x}
                            y="142"
                            textAnchor="middle"
                            fill="#737373"
                            fontSize="9"
                          >
                            {d.getDate()}/{d.getMonth() + 1}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                ) : (
                  <p className="text-xs text-neutral-500 text-center py-8">
                    Registre pelo menos 1 treino com este exercício para visualizar o gráfico de 1RM.
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2.5">
              {history.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-neutral-950 border border-neutral-800">
                  <p className="text-xs text-neutral-400">
                    Nenhum registro encontrado para <strong>{activeStudentName}</strong> neste exercício.
                  </p>
                </div>
              ) : (
                sortedHistoryDesc.map((entry, idx) => {
                  const d = new Date(entry.dateISO);
                  return (
                    <div
                      key={entry.dateISO + idx}
                      className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-white">
                          {d.toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="text-xs font-black text-orange-400">
                          Melhor 1RM: {entry.best1RM} kg
                        </span>
                      </div>
                      <div className="space-y-1">
                        {entry.sets.map((s) => (
                          <div
                            key={s.setNumber}
                            className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-black border border-neutral-900"
                          >
                            <span className="text-neutral-400">Série {s.setNumber}</span>
                            <span className="font-bold text-white">
                              {s.weightKg} kg × {s.reps} reps
                            </span>
                            <span className="text-neutral-500">{s.estimated1RM} kg</span>
                          </div>
                        ))}
                      </div>
                      {entry.note && (
                        <p className="text-[11px] text-orange-300 bg-orange-500/10 px-2.5 py-1.5 rounded-lg border border-orange-500/20">
                          Nota: {entry.note}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom CTA */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-950">
          <button
            type="button"
            onClick={() => onQuickTrain(exercise)}
            className="w-full py-3 rounded-2xl bg-orange-500 hover:bg-orange-400 active:scale-[0.99] text-black font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all"
          >
            <Play className="w-4 h-4 fill-black" />
            Treinar Este Exercício Agora
          </button>
        </div>
      </div>
    </div>
  );
};

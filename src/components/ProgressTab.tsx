import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  Activity,
  Calendar,
  Award,
  Scale,
  AlertCircle,
  Plus,
  Check,
  Ruler,
  Trash2,
} from 'lucide-react';
import {
  BodyAssessment,
  CustomAnatomyModels,
  Exercise,
  MuscleGroup,
  Student,
  WorkoutSession,
} from '../types';
import { MUSCLE_GROUPS } from '../data/exercises';
import { FullBodyMap } from './MuscleAvatar';
import { AssessmentModal } from './AssessmentModal';
import { formatDateBR } from '../utils/billing';

interface ProgressTabProps {
  student: Student;
  customAnatomy?: CustomAnatomyModels;
  sessions: WorkoutSession[];
  exercises: Exercise[];
  recovery: Record<MuscleGroup, { percent: number; hoursLeft: number }>;
  canAddAssessment?: boolean;
  onLogWeight: (weightKg: number) => void;
  onAddInjury: (muscle: MuscleGroup, note: string) => void;
  onToggleInjury: (injuryId: string) => void;
  onAddAssessment?: (assessment: Omit<BodyAssessment, 'id' | 'bmi'>) => void;
  onDeleteAssessment?: (assessmentId: string) => void;
}

const DONUT_PALETTE = ['#FF6B00', '#FB923C', '#FFFFFF', '#A3A3A3', '#525252'];

export const ProgressTab: React.FC<ProgressTabProps> = ({
  student,
  customAnatomy,
  sessions,
  exercises,
  recovery,
  canAddAssessment = true,
  onLogWeight,
  onAddInjury,
  onToggleInjury,
  onAddAssessment,
  onDeleteAssessment,
}) => {
  const [period, setPeriod] = useState<'7D' | '14D' | '30D' | 'ALL'>('14D');
  const [weightInput, setWeightInput] = useState(String(student.bodyWeightKg));
  const [showWeightForm, setShowWeightForm] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [photoAngle, setPhotoAngle] = useState<'frontPhotoUrl' | 'sidePhotoUrl' | 'backPhotoUrl'>('frontPhotoUrl');

  const [showInjuryForm, setShowInjuryForm] = useState(false);
  const [injuryMuscle, setInjuryMuscle] = useState<MuscleGroup>('Ombros');
  const [injuryNote, setInjuryNote] = useState('');

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  // Current period vs Previous period comparison (JEFIT style)
  const { filteredSessions, previousVolume } = useMemo(() => {
    if (period === 'ALL') {
      return { filteredSessions: sessions, previousVolume: 0 };
    }
    const days = period === '7D' ? 7 : period === '14D' ? 14 : 30;
    const now = Date.now();
    const cutoff = now - days * 24 * 60 * 60 * 1000;
    const prevCutoff = now - days * 2 * 24 * 60 * 60 * 1000;

    const current = sessions.filter((s) => new Date(s.dateISO).getTime() >= cutoff);
    const previous = sessions.filter((s) => {
      const ts = new Date(s.dateISO).getTime();
      return ts < cutoff && ts >= prevCutoff;
    });
    const prevVol = previous.reduce((acc, s) => acc + s.totalVolumeKg, 0);
    return { filteredSessions: current, previousVolume: prevVol };
  }, [sessions, period]);

  const totalVolume = useMemo(
    () => filteredSessions.reduce((acc, s) => acc + s.totalVolumeKg, 0),
    [filteredSessions]
  );

  const volumeDiff = totalVolume - previousVolume;
  const volumeDiffPct =
    previousVolume > 0 ? Math.round(((totalVolume - previousVolume) / previousVolume) * 100) : null;

  const totalMinutes = useMemo(
    () =>
      Math.round(
        filteredSessions.reduce((acc, s) => acc + s.durationSeconds, 0) / 60
      ),
    [filteredSessions]
  );

  const avgMinutesPerWorkout =
    filteredSessions.length > 0 ? Math.round(totalMinutes / filteredSessions.length) : 0;

  const muscleBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    let totalSets = 0;
    for (const s of filteredSessions) {
      for (const logged of s.exercises) {
        const ex = exerciseMap.get(logged.exerciseId);
        if (!ex) continue;
        const completed = logged.sets.filter((st) => st.completed).length;
        if (completed > 0) {
          counts[ex.primaryMuscle] = (counts[ex.primaryMuscle] || 0) + completed;
          totalSets += completed;
        }
      }
    }
    const items = Object.entries(counts)
      .map(([muscle, sets], idx) => ({
        muscle,
        sets,
        pct: totalSets > 0 ? Math.round((sets / totalSets) * 100) : 0,
        color: DONUT_PALETTE[idx % DONUT_PALETTE.length],
      }))
      .sort((a, b) => b.sets - a.sets);
    return { items, totalSets };
  }, [filteredSessions, exerciseMap]);

  const chartSessions = useMemo(() => {
    return [...filteredSessions]
      .sort((a, b) => new Date(a.dateISO).getTime() - new Date(b.dateISO).getTime())
      .slice(-7);
  }, [filteredSessions]);

  const maxVol = Math.max(1000, ...chartSessions.map((s) => s.totalVolumeKg));

  const recoveryPctOnly = useMemo(() => {
    const out: Partial<Record<MuscleGroup, number>> = {};
    for (const [k, v] of Object.entries(recovery)) {
      out[k as MuscleGroup] = v.percent;
    }
    return out;
  }, [recovery]);

  const topRecovering = useMemo(() => {
    return (Object.entries(recovery) as [MuscleGroup, { percent: number; hoursLeft: number }][])
      .filter(([m]) => m !== 'Cardio')
      .sort((a, b) => a[1].percent - b[1].percent)
      .slice(0, 5);
  }, [recovery]);

  const donutSegments = useMemo(() => {
    const radius = 38;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return muscleBreakdown.items.slice(0, 5).map((item) => {
      const length = (item.pct / 100) * circumference;
      const seg = {
        ...item,
        dashArray: `${Math.max(2, length - 2)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += length;
      return seg;
    });
  }, [muscleBreakdown]);

  // Body Weight Line Chart calculations
  const weightPoints = student.weightHistory.slice(-8);
  const wVals = weightPoints.map((w) => w.weightKg);
  const wMin = wVals.length ? Math.floor(Math.min(...wVals) - 1) : 60;
  const wMax = wVals.length ? Math.ceil(Math.max(...wVals) + 1) : 85;
  const wDelta =
    weightPoints.length >= 2
      ? Math.round((weightPoints[weightPoints.length - 1].weightKg - weightPoints[0].weightKg) * 10) / 10
      : 0;

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (!isNaN(val) && val >= 30) {
      onLogWeight(val);
      setShowWeightForm(false);
    }
  };

  const handleSaveInjury = (e: React.FormEvent) => {
    e.preventDefault();
    if (!injuryNote.trim()) return;
    onAddInjury(injuryMuscle, injuryNote);
    setInjuryNote('');
    setShowInjuryForm(false);
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-xl font-black text-white tracking-tight">
          Evolução & Recuperação
        </h1>
        <p className="text-xs text-neutral-400">
          Painel completo de <strong className="text-orange-400">{student.name}</strong>
        </p>
      </div>

      <div className="grid grid-cols-4 gap-1.5 p-1 rounded-2xl bg-neutral-950 border border-neutral-800">
        {(['7D', '14D', '30D', 'ALL'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPeriod(p)}
            className={`py-1.5 rounded-xl text-xs font-black transition-colors ${
              period === p
                ? 'bg-orange-500 text-black'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            {p === 'ALL' ? 'Tudo' : p}
          </button>
        ))}
      </div>

      {/* Total Volume Card + Weekly Comparison + Bar Chart */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-neutral-400">Volume Total Levantado</p>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-2xl font-black text-white">
                {totalVolume.toLocaleString('pt-BR')} kg
              </span>
              {volumeDiffPct !== null ? (
                <span className="inline-flex items-center gap-0.5 text-xs font-black text-orange-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {volumeDiffPct >= 0 ? `+${volumeDiffPct}%` : `${volumeDiffPct}%`}
                </span>
              ) : (
                <span className="text-xs font-bold text-orange-400">
                  {filteredSessions.length} treino(s)
                </span>
              )}
            </div>
            {previousVolume > 0 && (
              <p className="text-[11px] text-neutral-400 mt-0.5">
                Comparado ao período anterior:{' '}
                <strong className="text-white">
                  {volumeDiff >= 0 ? `+${volumeDiff.toLocaleString('pt-BR')}` : volumeDiff.toLocaleString('pt-BR')} kg
                </strong>
              </p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] text-neutral-500 uppercase font-bold">Média / Treino</p>
            <p className="text-sm font-black text-white">{avgMinutesPerWorkout} min</p>
          </div>
        </div>

        {chartSessions.length > 0 ? (
          <div className="flex items-end justify-between gap-2 h-32 pt-4 px-1">
            {chartSessions.map((s) => {
              const heightPct = Math.max(12, Math.round((s.totalVolumeKg / maxVol) * 100));
              const d = new Date(s.dateISO);
              const label = `${d.getDate()}/${d.getMonth() + 1}`;
              return (
                <div
                  key={s.id}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <span className="text-[9px] font-bold text-neutral-400">
                    {(s.totalVolumeKg / 1000).toFixed(1)}t
                  </span>
                  <div className="w-full max-w-[34px] flex-1 flex items-end">
                    <div
                      className="w-full rounded-t-xl bg-gradient-to-t from-orange-600 to-orange-400 transition-all duration-500"
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-neutral-500 font-medium">{label}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-neutral-500 text-center py-6">
            Conclua o primeiro treino de {student.name} para ver o gráfico de volume.
          </p>
        )}
      </div>

      {/* Body Weight Evolution Chart (JEFIT Screenshot #3) */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-orange-500" />
            <div>
              <h2 className="text-sm font-bold text-white">Peso Corporal</h2>
              <p className="text-[11px] text-neutral-400">
                Atual: <strong className="text-white">{student.bodyWeightKg} kg</strong>
                {wDelta !== 0 && (
                  <span className="ml-1.5 text-orange-400 font-bold">
                    ({wDelta > 0 ? `+${wDelta}` : wDelta} kg)
                  </span>
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowWeightForm((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-orange-500 hover:text-black border border-neutral-800 text-[11px] font-black text-white transition-colors"
          >
            <Plus className="w-3 h-3" />
            Pesagem
          </button>
        </div>

        {showWeightForm && (
          <form onSubmit={handleSaveWeight} className="flex items-center gap-2">
            <input
              type="number"
              step="0.1"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              placeholder="Ex: 78.5"
              className="flex-1 px-3 py-2 rounded-xl bg-black border border-neutral-800 text-xs font-bold text-white focus:outline-none focus:border-orange-500"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-orange-500 text-black text-xs font-black"
            >
              Salvar
            </button>
          </form>
        )}

        {weightPoints.length > 0 && (
          <svg viewBox="0 0 300 110" className="w-full h-28 overflow-visible">
            <line x1="24" y1="20" x2="290" y2="20" stroke="#1F1F1F" strokeWidth="1" />
            <line x1="24" y1="88" x2="290" y2="88" stroke="#1F1F1F" strokeWidth="1" />
            {weightPoints.length > 1 && (
              <polyline
                fill="none"
                stroke="#FF6B00"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={weightPoints
                  .map((pt, idx) => {
                    const x = 32 + (idx / (weightPoints.length - 1)) * 248;
                    const y = 88 - ((pt.weightKg - wMin) / Math.max(1, wMax - wMin)) * 68;
                    return `${x},${y}`;
                  })
                  .join(' ')}
              />
            )}
            {weightPoints.map((pt, idx) => {
              const x =
                weightPoints.length === 1
                  ? 156
                  : 32 + (idx / (weightPoints.length - 1)) * 248;
              const y = 88 - ((pt.weightKg - wMin) / Math.max(1, wMax - wMin)) * 68;
              const d = new Date(pt.dateISO);
              return (
                <g key={pt.dateISO + idx}>
                  <circle cx={x} cy={y} r="4" fill="#000" stroke="#FFFFFF" strokeWidth="2" />
                  <text
                    x={x}
                    y={y - 9}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="8.5"
                    fontWeight="700"
                  >
                    {pt.weightKg}
                  </text>
                  <text x={x} y="104" textAnchor="middle" fill="#737373" fontSize="8.5">
                    {d.getDate()}/{d.getMonth() + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* Body Assessment & Before/After Evolution Card */}
      {(() => {
        const assessments = student.assessments || [];
        const latest = assessments[0];
        const prev = assessments[1];
        const withPhotos = assessments.filter((a) => a[photoAngle]);
        const latestPhotoAssess = withPhotos[0];
        const earliestPhotoAssess = withPhotos.length > 1 ? withPhotos[withPhotos.length - 1] : null;

        const deltaStr = (curr?: number, old?: number, unit = 'cm') => {
          if (curr === undefined || old === undefined) return null;
          const d = Number((curr - old).toFixed(1));
          if (d === 0) return '0';
          return `${d > 0 ? '+' : ''}${d} ${unit}`;
        };

        return (
          <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-orange-500" />
                <div>
                  <h2 className="text-sm font-bold text-white">Avaliação Física</h2>
                  <p className="text-[10px] text-neutral-400">
                    {latest
                      ? `Última em ${formatDateBR(latest.dateISO)} • ${assessments.length} registro(s)`
                      : 'Medidas corporais, IMC, % gordura e fotos Antes x Depois'}
                  </p>
                </div>
              </div>
              {canAddAssessment && onAddAssessment && (
                <button
                  type="button"
                  onClick={() => setShowAssessmentModal(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-orange-500 text-black text-[10px] font-black flex items-center gap-1 shrink-0"
                >
                  <Plus className="w-3 h-3" />
                  Avaliar
                </button>
              )}
            </div>

            {latest ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                    <p className="text-[9px] uppercase font-bold text-neutral-500">IMC</p>
                    <p className="text-sm font-black text-white mt-0.5">{latest.bmi}</p>
                    <p className="text-[9px] text-orange-400 font-bold">
                      {latest.bmi < 18.5
                        ? 'Abaixo'
                        : latest.bmi < 25
                        ? 'Normal'
                        : latest.bmi < 30
                        ? 'Sobrepeso'
                        : 'Elevado'}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                    <p className="text-[9px] uppercase font-bold text-neutral-500">% Gordura</p>
                    <p className="text-sm font-black text-white mt-0.5">
                      {latest.bodyFatPct !== undefined ? `${latest.bodyFatPct}%` : '—'}
                    </p>
                    {prev?.bodyFatPct !== undefined && latest.bodyFatPct !== undefined && (
                      <p className="text-[9px] text-orange-400 font-bold">
                        {deltaStr(latest.bodyFatPct, prev.bodyFatPct, '%')}
                      </p>
                    )}
                  </div>
                  <div className="p-2.5 rounded-2xl bg-black border border-neutral-900">
                    <p className="text-[9px] uppercase font-bold text-neutral-500">Cintura</p>
                    <p className="text-sm font-black text-white mt-0.5">
                      {latest.measurements.waistCm ? `${latest.measurements.waistCm} cm` : '—'}
                    </p>
                    {deltaStr(latest.measurements.waistCm, prev?.measurements.waistCm) && (
                      <p className="text-[9px] text-orange-400 font-bold">
                        {deltaStr(latest.measurements.waistCm, prev?.measurements.waistCm)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Key Measurements Comparison Grid */}
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  {(
                    [
                      ['Peitoral', latest.measurements.chestCm, prev?.measurements.chestCm],
                      ['Abdômen', latest.measurements.abdomenCm, prev?.measurements.abdomenCm],
                      ['Braço Dir.', latest.measurements.rightArmCm, prev?.measurements.rightArmCm],
                      ['Coxa Dir.', latest.measurements.rightThighCm, prev?.measurements.rightThighCm],
                      ['Panturrilha', latest.measurements.calfCm, prev?.measurements.calfCm],
                      ['Quadril', latest.measurements.hipCm, prev?.measurements.hipCm],
                    ] as const
                  )
                    .filter(([, val]) => val !== undefined)
                    .map(([label, val, old]) => {
                      const d = deltaStr(val, old);
                      return (
                        <div
                          key={label}
                          className="px-3 py-2 rounded-xl bg-black border border-neutral-900 flex items-center justify-between"
                        >
                          <span className="text-neutral-400">{label}</span>
                          <span className="font-black text-white">
                            {val} cm{' '}
                            {d && <span className="text-[10px] text-orange-400 ml-0.5">({d})</span>}
                          </span>
                        </div>
                      );
                    })}
                </div>

                {latest.notes && (
                  <p className="text-[11px] text-neutral-400 bg-black border border-neutral-900 rounded-xl p-2.5">
                    {latest.notes}
                  </p>
                )}

                {/* Before vs After Photo Comparator */}
                {latestPhotoAssess && (
                  <div className="space-y-2 pt-2 border-t border-neutral-900">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wider text-orange-400">
                        Comparativo Antes x Depois
                      </span>
                      <div className="flex gap-1">
                        {(
                          [
                            ['frontPhotoUrl', 'Frente'],
                            ['sidePhotoUrl', 'Lado'],
                            ['backPhotoUrl', 'Costas'],
                          ] as const
                        ).map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setPhotoAngle(key)}
                            className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${
                              photoAngle === key
                                ? 'bg-orange-500 text-black'
                                : 'bg-black text-neutral-400 border border-neutral-800'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {earliestPhotoAssess ? (
                        <div className="rounded-2xl overflow-hidden border border-neutral-800 bg-black">
                          <img
                            src={earliestPhotoAssess[photoAngle]}
                            alt="Antes"
                            className="w-full aspect-[3/4] object-cover"
                          />
                          <div className="p-2 text-center">
                            <p className="text-[10px] font-black text-neutral-400">
                              ANTES • {formatDateBR(earliestPhotoAssess.dateISO)}
                            </p>
                            <p className="text-[10px] font-bold text-white">
                              {earliestPhotoAssess.weightKg} kg
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-neutral-800 bg-black flex items-center justify-center p-4 text-center">
                          <p className="text-[10px] text-neutral-500">
                            Adicione uma 2ª avaliação com foto para comparar Antes x Depois
                          </p>
                        </div>
                      )}
                      <div className="rounded-2xl overflow-hidden border border-orange-500/60 bg-black">
                        <img
                          src={latestPhotoAssess[photoAngle]}
                          alt="Atual"
                          className="w-full aspect-[3/4] object-cover"
                        />
                        <div className="p-2 text-center">
                          <p className="text-[10px] font-black text-orange-400">
                            ATUAL • {formatDateBR(latestPhotoAssess.dateISO)}
                          </p>
                          <p className="text-[10px] font-bold text-white">
                            {latestPhotoAssess.weightKg} kg
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {canAddAssessment && onDeleteAssessment && assessments.length > 0 && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onDeleteAssessment(latest.id)}
                      className="text-[10px] text-neutral-500 hover:text-red-400 flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remover última avaliação
                    </button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-neutral-500 text-center py-2">
                Nenhuma avaliação física registrada ainda.
              </p>
            )}
          </div>
        );
      })()}

      {/* Muscle Recovery Heatmap + Dated Injury Alerts (JEFIT Screenshot #3) */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-orange-500" />
            <h2 className="text-sm font-bold text-white">Recuperação Muscular</h2>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-neutral-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-500" /> Fadiga
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-orange-300" /> Parcial
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-white" /> Pronto
            </span>
          </div>
        </div>

        <FullBodyMap
          gender={student.gender}
          customAnatomy={customAnatomy}
          recoveryMap={recoveryPctOnly}
        />

        <div className="space-y-2 pt-2 border-t border-neutral-900">
          {topRecovering.map(([muscle, info]) => (
            <div key={muscle} className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white w-24">{muscle}</span>
              <div className="flex-1 mx-3 h-2 rounded-full bg-neutral-900 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    info.percent < 55
                      ? 'bg-orange-500'
                      : info.percent < 85
                      ? 'bg-orange-300'
                      : 'bg-white'
                  }`}
                  style={{ width: `${info.percent}%` }}
                />
              </div>
              <span className="font-bold text-white w-10 text-right">{info.percent}%</span>
              <span className="text-[10px] text-neutral-500 w-10 text-right">
                {info.hoursLeft > 0 ? `${info.hoursLeft}h` : 'Pronto'}
              </span>
            </div>
          ))}
        </div>

        {/* Dated Injury / Restriction Log */}
        <div className="pt-3 border-t border-neutral-900 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-orange-500" />
              Alertas de Lesão / Restrição
            </span>
            <button
              type="button"
              onClick={() => setShowInjuryForm((v) => !v)}
              className="text-[11px] font-bold text-orange-400 hover:underline"
            >
              {showInjuryForm ? 'Cancelar' : '+ Registrar'}
            </button>
          </div>

          {showInjuryForm && (
            <form onSubmit={handleSaveInjury} className="space-y-2 p-2.5 rounded-xl bg-black border border-neutral-800">
              <div className="flex gap-2">
                <select
                  value={injuryMuscle}
                  onChange={(e) => setInjuryMuscle(e.target.value as MuscleGroup)}
                  className="px-2 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white"
                >
                  {MUSCLE_GROUPS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={injuryNote}
                  onChange={(e) => setInjuryNote(e.target.value)}
                  placeholder="Ex: Desconforto no ombro direito"
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-orange-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-orange-500 text-black text-xs font-black"
              >
                Salvar Alerta com Data de Hoje
              </button>
            </form>
          )}

          {student.injuries.length === 0 ? (
            <p className="text-[11px] text-neutral-500">Nenhuma lesão ou restrição ativa.</p>
          ) : (
            <div className="space-y-1.5">
              {student.injuries.map((inj) => {
                const d = new Date(inj.dateISO);
                return (
                  <div
                    key={inj.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                      inj.active
                        ? 'bg-orange-500/10 border-orange-500/40'
                        : 'bg-black border-neutral-900 opacity-60'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {inj.muscle} —{' '}
                        <span className="text-orange-400">
                          {d.toLocaleDateString('pt-BR')}
                        </span>
                      </p>
                      <p className="text-[11px] text-neutral-300 truncate">{inj.note}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleInjury(inj.id)}
                      className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 ${
                        inj.active
                          ? 'bg-white text-black'
                          : 'bg-neutral-900 text-neutral-400 border border-neutral-800'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      {inj.active ? 'Ativo' : 'Recuperado'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Muscle Breakdown Donut Chart */}
      <div className="p-4 rounded-3xl bg-neutral-950 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white">Distribuição por Músculo</h2>
          <span className="text-xs text-neutral-400">{muscleBreakdown.totalSets} séries</span>
        </div>

        {muscleBreakdown.items.length > 0 ? (
          <div className="flex items-center gap-4">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#171717"
                  strokeWidth="12"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.muscle}
                    cx="50"
                    cy="50"
                    r="38"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="12"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                    strokeLinecap="round"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-black text-white">
                  {muscleBreakdown.items[0]?.pct}%
                </span>
                <span className="text-[9px] text-neutral-400 truncate max-w-[60px]">
                  {muscleBreakdown.items[0]?.muscle}
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-1.5">
              {muscleBreakdown.items.slice(0, 5).map((item) => (
                <div key={item.muscle} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-white font-medium">{item.muscle}</span>
                  </div>
                  <span className="text-neutral-400 font-semibold">
                    {item.sets} séries ({item.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-neutral-500">Sem séries registradas no período.</p>
        )}
      </div>

      {/* Recent Sessions History */}
      <div className="space-y-2">
        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500 px-1 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-orange-500" />
          Histórico Recente
        </h2>
        {sessions.length === 0 ? (
          <p className="text-xs text-neutral-500 px-1">Nenhum treino registrado ainda.</p>
        ) : (
          sessions.slice(0, 5).map((s) => {
            const d = new Date(s.dateISO);
            const dateLabel = d.toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'short',
            });
            return (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-neutral-950 border border-neutral-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/15 text-orange-500 flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{s.dayTitle}</p>
                    <p className="text-[11px] text-neutral-400">
                      {dateLabel} • {Math.round(s.durationSeconds / 60)} min •{' '}
                      {s.exercises.length} exerc.
                      {s.rpe !== undefined ? ` • PSE ${s.rpe}/10` : ''}
                    </p>
                    {s.feedbackNote && (
                      <p className="text-[10px] text-orange-300 truncate mt-0.5">
                        “{s.feedbackNote}”
                      </p>
                    )}
                  </div>
                </div>
                <span className="text-xs font-black text-orange-400 shrink-0">
                  {s.totalVolumeKg.toLocaleString('pt-BR')} kg
                </span>
              </div>
            );
          })
        )}
      </div>
      {showAssessmentModal && onAddAssessment && (
        <AssessmentModal
          studentName={student.name}
          initialWeightKg={student.bodyWeightKg}
          onSave={(a) => {
            onAddAssessment(a);
            setShowAssessmentModal(false);
          }}
          onClose={() => setShowAssessmentModal(false)}
        />
      )}
    </div>
  );
};

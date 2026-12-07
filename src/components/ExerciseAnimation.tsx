import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { AnatomyGender, AnimationType, CustomAnatomyModels, MuscleGroup } from '../types';
import { resolveExerciseMedia } from '../utils/exerciseMedia';
import { getMuscleRegion, resolveAnatomyImage } from './MuscleAvatar';

interface ExerciseAnimationProps {
  animationType: AnimationType;
  primaryMuscle: MuscleGroup;
  gender?: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  compact?: boolean;
  showControls?: boolean;
  className?: string;
  exerciseName?: string;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const ExerciseAnimation: React.FC<ExerciseAnimationProps> = ({
  animationType,
  primaryMuscle,
  gender = 'male',
  customAnatomy,
  compact = false,
  showControls = false,
  className = '',
  exerciseName,
}) => {
  const media = exerciseName ? resolveExerciseMedia(exerciseName) : null;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0); // 0 to 1 smooth wave
  const [isConcentric, setIsConcentric] = useState(true);
  const phaseRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) {
      lastTimeRef.current = null;
      return;
    }
    let rafId: number;
    const tick = (now: number) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      phaseRef.current = (phaseRef.current + dt * 2.4 * speed) % (Math.PI * 2);
      const t = 0.5 - 0.5 * Math.cos(phaseRef.current);
      setProgress(t);
      setIsConcentric(phaseRef.current < Math.PI);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  const t = progress;
  const muscleOpacity = 0.2 + t * 0.72;
  const activationPct = Math.round(28 + t * 72);

  // Strictly Black, White & Orange
  const bodyStroke = '#FFFFFF';
  const bodyFill = '#262626';
  const accent = '#FF6B00';
  const glow = '#FB923C';
  const equipStroke = '#737373';
  const equipDark = '#171717';
  const plateColor = '#FF6B00';

  const region = getMuscleRegion(primaryMuscle, gender);
  const anatomyImgSrc = resolveAnatomyImage(gender, region.view, customAnatomy);

  // Compact thumbnail for exercise list cards: real JPG thumbnail (or pulsing 3D anatomy fallback)
  if (compact) {
    if (media) {
      return (
        <div
          className={`relative overflow-hidden rounded-xl bg-white border border-neutral-800 h-20 flex items-center justify-center p-1 ${className}`}
        >
          <img
            src={media.imgUrl}
            alt={exerciseName ?? primaryMuscle}
            loading="lazy"
            className="w-full h-full object-contain select-none"
          />
          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[8px] font-black text-orange-400">
            3D
          </span>
        </div>
      );
    }
    if (primaryMuscle === 'Cardio') {
      return (
        <div
          className={`relative overflow-hidden rounded-xl bg-black border border-neutral-800 h-20 flex items-center justify-center ${className}`}
        >
          <svg viewBox="0 0 100 60" className="w-20 h-14">
            <path
              d="M6 32 H28 L36 12 L46 48 L56 24 L62 32 H94"
              fill="none"
              stroke="#FF6B00"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.45 + t * 0.55}
            />
          </svg>
        </div>
      );
    }

    const scale = 1 + t * 0.045;
    const cMaskId = `compact-mask-${animationType}-${gender}`;
    const cWhiteId = `compact-white-${animationType}-${gender}`;
    const cFeatherId = `compact-feather-${animationType}-${gender}`;
    return (
      <div
        className={`relative overflow-hidden rounded-xl bg-black border border-neutral-800 h-20 ${className}`}
      >
        <svg viewBox={region.crop} className="w-full h-full select-none">
          <defs>
            <filter id={cWhiteId}>
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
              />
            </filter>
            <filter id={cFeatherId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="1.2" />
            </filter>
            <mask id={cMaskId}>
              <image
                href={anatomyImgSrc}
                x="0"
                y="0"
                width="320"
                height="680"
                preserveAspectRatio="xMidYMid meet"
                filter={`url(#${cWhiteId})`}
              />
            </mask>
          </defs>
          <g
            style={{
              transformOrigin: '160px 300px',
              transform: `scale(${scale})`,
            }}
          >
            <image
              href={anatomyImgSrc}
              x="0"
              y="0"
              width="320"
              height="680"
              preserveAspectRatio="xMidYMid meet"
            />
            <g mask={`url(#${cMaskId})`}>
              {region.paths.map((d, idx) => (
                <g key={idx}>
                  <path
                    d={d}
                    fill="#FF6B00"
                    fillOpacity={muscleOpacity * 0.92}
                    style={{ mixBlendMode: 'multiply' }}
                    filter={`url(#${cFeatherId})`}
                  />
                  <path
                    d={d}
                    fill="#FF6B00"
                    fillOpacity={muscleOpacity * 0.24}
                    style={{ mixBlendMode: 'screen' }}
                    filter={`url(#${cFeatherId})`}
                  />
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // Apparatus biomechanical scene (synchronized with 3D anatomy panel)
  const renderScene = () => {
    switch (animationType) {
      case 'bench_press': {
        const barY = lerp(88, 42, t);
        const elbowY = lerp(112, 72, t);
        const elbowX = lerp(118, 126, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="64" y="114" width="128" height="10" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="80" y1="124" x2="74" y2="158" stroke={equipStroke} strokeWidth="4" strokeLinecap="round" />
            <line x1="176" y1="124" x2="182" y2="158" stroke={equipStroke} strokeWidth="4" strokeLinecap="round" />
            <line x1="94" y1="44" x2="94" y2="158" stroke="#404040" strokeWidth="4" />
            <circle cx="80" cy="100" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="93" y1="106" x2="152" y2="106" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="114" cy="102" rx="14" ry="7" fill={accent} opacity={muscleOpacity} />
            <polyline points="152,106 188,108 194,154" fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`108,104 ${elbowX},${elbowY} 118,${barY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="118" cy={barY} r="16" fill={plateColor} fillOpacity="0.28" stroke={glow} strokeWidth="3" />
            <circle cx="118" cy={barY} r="5" fill="#FFFFFF" />
          </g>
        );
      }

      case 'incline_press': {
        const handY = lerp(80, 38, t);
        const handX = lerp(112, 118, t);
        const elbowX = lerp(95, 110, t);
        const elbowY = lerp(102, 68, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <line x1="78" y1="78" x2="132" y2="128" stroke={equipStroke} strokeWidth="10" strokeLinecap="round" />
            <line x1="132" y1="128" x2="174" y2="128" stroke={equipStroke} strokeWidth="10" strokeLinecap="round" />
            <line x1="98" y1="102" x2="86" y2="158" stroke={equipStroke} strokeWidth="4" />
            <line x1="164" y1="128" x2="172" y2="158" stroke={equipStroke} strokeWidth="4" />
            <circle cx="88" cy="64" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="98" y1="76" x2="138" y2="118" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="112" cy="86" rx="11" ry="8" fill={accent} opacity={muscleOpacity} transform="rotate(-35 112 86)" />
            <polyline points="138,118 178,120 184,155" fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`104,84 ${elbowX},${elbowY} ${handX},${handY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x={handX - 13} y={handY - 6} width="26" height="12" rx="4" fill={plateColor} stroke={glow} strokeWidth="2" />
          </g>
        );
      }

      case 'fly_machine':
      case 'cable_crossover': {
        const armAngle = lerp(0.15, 1.35, t);
        const lx = 140 - Math.cos(armAngle) * 58;
        const rx = 140 + Math.cos(armAngle) * 58;
        const hy = 72 + Math.sin(armAngle) * 28;
        return (
          <g>
            <rect x="128" y="34" width="24" height="118" rx="6" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="72" y1="42" x2="208" y2="42" stroke={equipStroke} strokeWidth="4" strokeLinecap="round" />
            <line x1="78" y1="42" x2={lx} y2={hy} stroke={glow} strokeWidth="2.5" strokeDasharray={animationType === 'cable_crossover' ? '4 2' : undefined} />
            <line x1="202" y1="42" x2={rx} y2={hy} stroke={glow} strokeWidth="2.5" strokeDasharray={animationType === 'cable_crossover' ? '4 2' : undefined} />
            <circle cx="140" cy="48" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <rect x="122" y="64" width="36" height="44" rx="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <rect x="126" y="70" width="12" height="14" rx="4" fill={accent} opacity={muscleOpacity} />
            <rect x="142" y="70" width="12" height="14" rx="4" fill={accent} opacity={muscleOpacity} />
            <line x1="122" y1="74" x2={lx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <line x1="158" y1="74" x2={rx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={lx} cy={hy} r="5" fill={glow} />
            <circle cx={rx} cy={hy} r="5" fill={glow} />
            <line x1="128" y1="108" x2="122" y2="152" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="152" y1="108" x2="158" y2="152" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
          </g>
        );
      }

      case 'pushup': {
        const chestY = lerp(136, 98, t);
        const hipY = lerp(134, 114, t);
        const elbowX = lerp(96, 108, t);
        const elbowY = lerp(128, 126, t);
        return (
          <g>
            <line x1="20" y1="154" x2="260" y2="154" stroke="#404040" strokeWidth="3" />
            <circle cx="80" cy={chestY - 12} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="92" y1={chestY} x2="162" y2={hipY} stroke={bodyStroke} strokeWidth="12" strokeLinecap="round" />
            <line x1="162" y1={hipY} x2="220" y2="148" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <ellipse cx="110" cy={chestY + 4} rx="12" ry="6" fill={accent} opacity={muscleOpacity} />
            <polyline points={`100,${chestY} ${elbowX},${elbowY} 102,150`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }

      case 'lat_pulldown':
      case 'pullup': {
        const barY = lerp(34, 72, t);
        const elbowY = lerp(52, 92, t);
        const elbowSpread = lerp(36, 44, t);
        return (
          <g>
            <line x1="140" y1="14" x2="140" y2={barY} stroke={glow} strokeWidth="2.5" />
            <rect x="114" y="10" width="52" height="8" rx="3" fill={equipStroke} />
            <line x1="82" y1={barY} x2="198" y2={barY} stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <rect x="116" y="132" width="48" height="8" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="140" cy="64" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <path d="M122 80 L158 80 L150 130 L130 130 Z" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M122 84 L132 114 L126 116 Z" fill={accent} opacity={muscleOpacity} />
            <path d="M158 84 L148 114 L154 116 Z" fill={accent} opacity={muscleOpacity} />
            <polyline points={`122,82 ${140 - elbowSpread},${elbowY} 92,${barY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`158,82 ${140 + elbowSpread},${elbowY} 188,${barY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }

      case 'seated_row': {
        const handleX = lerp(172, 118, t);
        const elbowX = lerp(142, 86, t);
        return (
          <g>
            <line x1="20" y1="156" x2="260" y2="156" stroke="#262626" strokeWidth="2" />
            <rect x="74" y="128" width="94" height="9" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <rect x="218" y="34" width="16" height="122" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1={handleX} y1="98" x2="218" y2="98" stroke={glow} strokeWidth="2.5" />
            <circle cx="104" cy="60" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="104" y1="74" x2="106" y2="122" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="99" cy="92" rx="7" ry="15" fill={accent} opacity={muscleOpacity} />
            <polyline points="108,124 166,122 204,132" fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`106,84 ${elbowX},104 ${handleX},98`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x={handleX - 4} y="90" width="8" height="16" rx="2" fill="#FFFFFF" />
          </g>
        );
      }

      case 'barbell_row': {
        const barY = lerp(128, 92, t);
        const elbowY = lerp(100, 68, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <polyline points="148,96 156,126 146,154" fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <line x1="148" y1="96" x2="104" y2="72" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <circle cx="90" cy="62" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <ellipse cx="122" cy="80" rx="14" ry="7" fill={accent} opacity={muscleOpacity} transform="rotate(28 122 80)" />
            <polyline points={`110,78 124,${elbowY} 112,${barY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="112" cy={barY} r="14" fill={plateColor} fillOpacity="0.28" stroke={glow} strokeWidth="3" />
            <circle cx="112" cy={barY} r="4" fill="#FFFFFF" />
          </g>
        );
      }

      case 'shoulder_press': {
        const handY = lerp(70, 26, t);
        const elbowY = lerp(88, 52, t);
        const elbowSpread = lerp(38, 28, t);
        return (
          <g>
            <rect x="128" y="62" width="24" height="86" rx="6" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="140" cy="54" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <rect x="122" y="70" width="36" height="46" rx="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <circle cx="120" cy="76" r="8" fill={accent} opacity={muscleOpacity} />
            <circle cx="160" cy="76" r="8" fill={accent} opacity={muscleOpacity} />
            <polyline points={`120,76 ${140 - elbowSpread},${elbowY} 110,${handY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`160,76 ${140 + elbowSpread},${elbowY} 170,${handY}`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="98" y={handY - 5} width="24" height="10" rx="3" fill={plateColor} stroke={glow} strokeWidth="2" />
            <rect x="158" y={handY - 5} width="24" height="10" rx="3" fill={plateColor} stroke={glow} strokeWidth="2" />
          </g>
        );
      }

      case 'lateral_raise': {
        const angle = lerp(1.38, 0.05, t);
        const lx = 122 - Math.cos(angle) * 48;
        const ly = 72 + Math.sin(angle) * 48;
        const rx = 158 + Math.cos(angle) * 48;
        const ry = 72 + Math.sin(angle) * 48;
        return (
          <g>
            <circle cx="140" cy="48" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <rect x="124" y="64" width="32" height="48" rx="9" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <circle cx="121" cy="70" r="8" fill={accent} opacity={muscleOpacity} />
            <circle cx="159" cy="70" r="8" fill={accent} opacity={muscleOpacity} />
            <line x1="122" y1="72" x2={lx} y2={ly} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <line x1="158" y1="72" x2={rx} y2={ry} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={lx} cy={ly} r="7" fill={plateColor} stroke={glow} strokeWidth="2" />
            <circle cx={rx} cy={ry} r="7" fill={plateColor} stroke={glow} strokeWidth="2" />
            <line x1="130" y1="112" x2="126" y2="154" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="150" y1="112" x2="154" y2="154" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
          </g>
        );
      }

      case 'front_raise': {
        const angle = lerp(1.35, 0.0, t);
        const hx = 124 + Math.cos(angle) * 52;
        const hy = 72 + Math.sin(angle) * 52;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="52" y="34" width="14" height="124" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="66" y1="142" x2={hx} y2={hy} stroke={glow} strokeWidth="2" />
            <circle cx="122" cy="48" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="122" y1="64" x2="122" y2="112" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <circle cx="124" cy="72" r="8" fill={accent} opacity={muscleOpacity} />
            <line x1="122" y1="112" x2="118" y2="154" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <line x1="124" y1="72" x2={hx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={hx} cy={hy} r="5" fill="#FFFFFF" />
          </g>
        );
      }

      case 'bicep_curl':
      case 'hammer_curl':
      case 'preacher_curl': {
        const angle = lerp(1.3, -0.75, t);
        const elbowX = 132;
        const elbowY = 102;
        const hx = elbowX + Math.cos(angle) * 36;
        const hy = elbowY + Math.sin(angle) * 36;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            {animationType === 'preacher_curl' && (
              <polygon points="134,90 156,118 144,156 122,156" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            )}
            <circle cx="122" cy="46" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="122" y1="62" x2="122" y2="112" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <line x1="122" y1="112" x2="120" y2="154" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <line x1="126" y1="70" x2={elbowX} y2={elbowY} stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="132" cy="84" rx="6" ry="11" fill={accent} opacity={muscleOpacity} />
            <line x1={elbowX} y1={elbowY} x2={hx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={hx} cy={hy} r="8" fill={plateColor} stroke={glow} strokeWidth="2.5" />
          </g>
        );
      }

      case 'tricep_pushdown':
      case 'tricep_dip': {
        const angle = lerp(-0.35, 1.35, t);
        const elbowX = 130;
        const elbowY = 98;
        const hx = elbowX + Math.cos(angle) * 36;
        const hy = elbowY + Math.sin(angle) * 36;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="196" y="24" width="16" height="134" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="196" y1="34" x2={hx} y2={hy} stroke={glow} strokeWidth="2.5" />
            <circle cx="120" cy="46" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="120" y1="62" x2="120" y2="112" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <line x1="120" y1="112" x2="118" y2="154" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <line x1="124" y1="70" x2={elbowX} y2={elbowY} stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="122" cy="86" rx="5" ry="11" fill={accent} opacity={muscleOpacity} />
            <line x1={elbowX} y1={elbowY} x2={hx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={hx} cy={hy} r="5" fill="#FFFFFF" />
          </g>
        );
      }

      case 'tricep_overhead': {
        const angle = lerp(2.2, 0.35, t);
        const elbowX = 132;
        const elbowY = 50;
        const hx = elbowX + Math.cos(angle) * 34;
        const hy = elbowY - Math.sin(angle) * 34;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="54" y="26" width="14" height="132" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="68" y1="122" x2={hx} y2={hy} stroke={glow} strokeWidth="2" />
            <circle cx="136" cy="56" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="132" y1="70" x2="126" y2="116" stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <line x1="126" y1="116" x2="122" y2="154" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <line x1="132" y1="72" x2={elbowX} y2={elbowY} stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="128" cy="60" rx="5" ry="10" fill={accent} opacity={muscleOpacity} />
            <line x1={elbowX} y1={elbowY} x2={hx} y2={hy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx={hx} cy={hy} r="5" fill="#FFFFFF" />
          </g>
        );
      }

      case 'wrist_curl': {
        const wy = lerp(112, 94, t);
        return (
          <g>
            <rect x="64" y="114" width="110" height="10" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="88" y1="104" x2="158" y2="104" stroke={bodyStroke} strokeWidth="11" strokeLinecap="round" />
            <ellipse cx="128" cy="102" rx="22" ry="6" fill={accent} opacity={muscleOpacity} />
            <line x1="158" y1="104" x2="184" y2={wy} stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" />
            <circle cx="186" cy={wy} r="10" fill={plateColor} stroke={glow} strokeWidth="2.5" />
          </g>
        );
      }

      case 'crunch': {
        const headX = lerp(128, 152, t);
        const headY = lerp(66, 98, t);
        return (
          <g>
            <line x1="20" y1="156" x2="260" y2="156" stroke="#262626" strokeWidth="2" />
            <rect x="196" y="24" width="14" height="132" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="196" y1="34" x2={headX + 8} y2={headY + 4} stroke={glow} strokeWidth="2.5" />
            <polyline points="116,152 146,152 114,116" fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M114,116 Q130,${lerp(92, 114, t)} ${headX},${headY + 12}`} fill="none" stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="130" cy={lerp(100, 114, t)} rx="10" ry="8" fill={accent} opacity={muscleOpacity} />
            <circle cx={headX} cy={headY} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
          </g>
        );
      }

      case 'plank': {
        const pulse = Math.sin(t * Math.PI) * 2;
        return (
          <g>
            <line x1="20" y1="152" x2="260" y2="152" stroke="#404040" strokeWidth="3" />
            <circle cx="76" cy={112 + pulse} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="90" y1={118 + pulse} x2="218" y2="144" stroke={bodyStroke} strokeWidth="12" strokeLinecap="round" />
            <ellipse cx="138" cy={128 + pulse} rx="22" ry="7" fill={accent} opacity={muscleOpacity} transform="rotate(11 138 128)" />
            <polyline points={`96,${120 + pulse} 94,148 76,148`} fill="none" stroke={bodyStroke} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      }

      case 'leg_raise': {
        const legAngle = lerp(1.45, 0.1, t);
        const kx = 136 + Math.cos(legAngle) * 46;
        const ky = 104 + Math.sin(legAngle) * 46;
        return (
          <g>
            <rect x="114" y="34" width="14" height="124" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="136" cy="48" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="136" y1="62" x2="136" y2="104" stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="140" cy="92" rx="7" ry="12" fill={accent} opacity={muscleOpacity} />
            <line x1="136" y1="104" x2={kx} y2={ky} stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
          </g>
        );
      }

      case 'squat': {
        const hipY = lerp(88, 122, t);
        const hipX = lerp(136, 114, t);
        const shoulderY = lerp(48, 86, t);
        const shoulderX = lerp(138, 134, t);
        const kneeX = lerp(140, 154, t);
        const kneeY = lerp(122, 124, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <line x1="92" y1="24" x2="92" y2="158" stroke="#404040" strokeWidth="4" />
            <line x1="184" y1="24" x2="184" y2="158" stroke="#404040" strokeWidth="4" />
            <polyline points={`${hipX},${hipY} ${kneeX},${kneeY} 136,154`} fill="none" stroke={bodyStroke} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={(hipX + kneeX) / 2} cy={(hipY + kneeY) / 2} rx="11" ry="7" fill={accent} opacity={muscleOpacity} />
            <line x1={hipX} y1={hipY} x2={shoulderX} y2={shoulderY} stroke={bodyStroke} strokeWidth="14" strokeLinecap="round" />
            <circle cx={shoulderX + 4} cy={shoulderY - 14} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <circle cx={shoulderX - 4} cy={shoulderY + 2} r="14" fill={plateColor} fillOpacity="0.28" stroke={glow} strokeWidth="3" />
            <circle cx={shoulderX - 4} cy={shoulderY + 2} r="4" fill="#FFFFFF" />
          </g>
        );
      }

      case 'leg_press': {
        const sledShift = lerp(0, 32, t);
        const footX = 166 + sledShift;
        const footY = 92 - sledShift;
        const kneeX = lerp(118, 140, t);
        const kneeY = lerp(94, 108, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <line x1="124" y1="148" x2="232" y2="40" stroke={equipStroke} strokeWidth="5" strokeLinecap="round" />
            <line x1="74" y1="96" x2="114" y2="136" stroke={equipStroke} strokeWidth="10" strokeLinecap="round" />
            <circle cx="76" cy="84" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="86" y1="96" x2="114" y2="128" stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <polyline points={`114,128 ${kneeX},${kneeY} ${footX},${footY}`} fill="none" stroke={bodyStroke} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={(114 + kneeX) / 2 + 4} cy={(128 + kneeY) / 2} rx="12" ry="7" fill={accent} opacity={muscleOpacity} transform="rotate(-35 125 115)" />
            <line x1={footX - 8} y1={footY - 14} x2={footX + 14} y2={footY + 8} stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
            <circle cx={footX + 14} cy={footY - 14} r="13" fill={plateColor} fillOpacity="0.3" stroke={glow} strokeWidth="2.5" />
          </g>
        );
      }

      case 'leg_extension': {
        const angle = lerp(1.5, 0.05, t);
        const kx = 148;
        const ky = 112;
        const fx = kx + Math.cos(angle) * 44;
        const fy = ky + Math.sin(angle) * 44;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="88" y="66" width="12" height="58" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <rect x="94" y="114" width="58" height="10" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="106" cy="56" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="106" y1="70" x2="108" y2="112" stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <line x1="108" y1="112" x2={kx} y2={ky} stroke={bodyStroke} strokeWidth="11" strokeLinecap="round" />
            <ellipse cx="128" cy="108" rx="16" ry="6" fill={accent} opacity={muscleOpacity} />
            <line x1={kx} y1={ky} x2={fx} y2={fy} stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <circle cx={fx} cy={fy} r="7" fill={plateColor} stroke={glow} strokeWidth="2" />
          </g>
        );
      }

      case 'leg_curl': {
        const angle = lerp(0.08, -1.6, t);
        const kx = 156;
        const ky = 108;
        const fx = kx + Math.cos(angle) * 44;
        const fy = ky + Math.sin(angle) * 44;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="64" y="114" width="98" height="10" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="76" cy="100" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="88" y1="108" x2={kx} y2={ky} stroke={bodyStroke} strokeWidth="12" strokeLinecap="round" />
            <ellipse cx="136" cy="104" rx="16" ry="6" fill={accent} opacity={muscleOpacity} />
            <line x1={kx} y1={ky} x2={fx} y2={fy} stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <circle cx={fx} cy={fy} r="7" fill={plateColor} stroke={glow} strokeWidth="2" />
          </g>
        );
      }

      case 'lunge': {
        const hipY = lerp(88, 118, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <circle cx="136" cy={hipY - 52} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="136" y1={hipY - 38} x2="136" y2={hipY} stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <polyline points={`136,${hipY} 174,${lerp(122, 120, t)} 174,154`} fill="none" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
            <polyline points={`136,${hipY} 108,${lerp(128, 146, t)} 84,154`} fill="none" stroke="#737373" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="154" cy={hipY + 14} rx="12" ry="6" fill={accent} opacity={muscleOpacity} />
            <line x1="136" y1={hipY - 32} x2="136" y2={hipY + 12} stroke={bodyStroke} strokeWidth="6" strokeLinecap="round" />
            <rect x="128" y={hipY + 10} width="16" height="8" rx="3" fill={plateColor} stroke={glow} strokeWidth="2" />
          </g>
        );
      }

      case 'hip_thrust': {
        const hipY = lerp(136, 102, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="52" y="102" width="44" height="56" rx="6" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="88" cy="88" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="98" y1="102" x2="146" y2={hipY} stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="144" cy={hipY + 4} rx="12" ry="9" fill={accent} opacity={muscleOpacity} />
            <polyline points={`146,${hipY} 186,104 188,154`} fill="none" stroke={bodyStroke} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="146" cy={hipY - 4} r="14" fill={plateColor} fillOpacity="0.28" stroke={glow} strokeWidth="3" />
            <circle cx="146" cy={hipY - 4} r="4" fill="#FFFFFF" />
          </g>
        );
      }

      case 'glute_kickback': {
        const angle = lerp(1.4, 2.55, t);
        const fx = 144 + Math.cos(angle) * 54;
        const fy = 104 + Math.sin(angle) * 54;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="200" y="28" width="14" height="130" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <line x1="200" y1="146" x2={fx} y2={fy} stroke={glow} strokeWidth="2" />
            <circle cx="156" cy="54" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="154" y1="68" x2="144" y2="104" stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <line x1="144" y1="104" x2="148" y2="154" stroke="#737373" strokeWidth="8" strokeLinecap="round" />
            <ellipse cx="138" cy="104" rx="10" ry="8" fill={accent} opacity={muscleOpacity} />
            <line x1="144" y1="104" x2={fx} y2={fy} stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
          </g>
        );
      }

      case 'abductor_machine': {
        const spread = lerp(14, 46, t);
        return (
          <g>
            <rect x="116" y="106" width="48" height="12" rx="4" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="140" cy="48" r="11" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <rect x="124" y="64" width="32" height="44" rx="8" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <ellipse cx="122" cy="108" rx="9" ry="7" fill={accent} opacity={muscleOpacity} />
            <ellipse cx="158" cy="108" rx="9" ry="7" fill={accent} opacity={muscleOpacity} />
            <line x1="130" y1="108" x2={140 - spread} y2="146" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <line x1="150" y1="108" x2={140 + spread} y2="146" stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <rect x={140 - spread - 8} y="136" width="10" height="18" rx="4" fill={plateColor} stroke={glow} strokeWidth="1.5" />
            <rect x={140 + spread - 2} y="136" width="10" height="18" rx="4" fill={plateColor} stroke={glow} strokeWidth="1.5" />
          </g>
        );
      }

      case 'calf_raise': {
        const lift = lerp(0, 18, t);
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <rect x="116" y="144" width="48" height="14" rx="3" fill={equipDark} stroke={equipStroke} strokeWidth="2" />
            <circle cx="140" cy={42 - lift} r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="140" y1={56 - lift} x2="140" y2={102 - lift} stroke={bodyStroke} strokeWidth="13" strokeLinecap="round" />
            <line x1="140" y1={102 - lift} x2="140" y2={144 - lift} stroke={bodyStroke} strokeWidth="9" strokeLinecap="round" />
            <ellipse cx="134" cy={128 - lift} rx="6" ry="12" fill={accent} opacity={muscleOpacity} />
            <line x1="140" y1={144 - lift} x2="152" y2="144" stroke={bodyStroke} strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      }

      case 'cardio_bike': {
        const crankAngle = phaseRef.current * 2;
        const px = 152 + Math.cos(crankAngle) * 18;
        const py = 128 + Math.sin(crankAngle) * 18;
        return (
          <g>
            <line x1="20" y1="158" x2="260" y2="158" stroke="#262626" strokeWidth="2" />
            <circle cx="192" cy="130" r="22" fill={equipDark} stroke={glow} strokeWidth="2.5" />
            <line x1="106" y1="156" x2="196" y2="156" stroke={equipStroke} strokeWidth="4" />
            <line x1="122" y1="104" x2="152" y2="130" stroke={equipStroke} strokeWidth="5" />
            <line x1="152" y1="130" x2="184" y2="74" stroke={equipStroke} strokeWidth="5" />
            <circle cx="148" cy="48" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="144" y1="62" x2="122" y2="100" stroke={bodyStroke} strokeWidth="12" strokeLinecap="round" />
            <line x1="144" y1="66" x2="180" y2="76" stroke={bodyStroke} strokeWidth="6" strokeLinecap="round" />
            <polyline points={`122,100 ${138 + Math.cos(crankAngle) * 8},${112 + Math.sin(crankAngle) * 6} ${px},${py}`} fill="none" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={px} cy={py} r="4" fill={glow} />
          </g>
        );
      }

      case 'cardio_run':
      default: {
        const stride = Math.sin(phaseRef.current * 2) * 26;
        return (
          <g>
            <line x1="68" y1="150" x2="206" y2="138" stroke={equipStroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="192" y1="138" x2="196" y2="70" stroke={equipStroke} strokeWidth="5" />
            <rect x="180" y="64" width="28" height="10" rx="3" fill={plateColor} />
            <circle cx="136" cy="48" r="10" fill={bodyFill} stroke={bodyStroke} strokeWidth="2.5" />
            <line x1="134" y1="62" x2="128" y2="104" stroke={bodyStroke} strokeWidth="12" strokeLinecap="round" />
            <line x1="128" y1="104" x2={132 + stride} y2="142" stroke={bodyStroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="128" y1="104" x2={132 - stride} y2="142" stroke="#737373" strokeWidth="8" strokeLinecap="round" />
            <line x1="134" y1="72" x2={136 - stride * 0.8} y2="96" stroke={bodyStroke} strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      }
    }
  };

  // Subtle 2.5D breathing / contraction transform for the 3D reference model
  const anatomyScale = 1 + t * 0.04;
  const anatomyShiftY = -t * 4;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-b from-neutral-950 to-black border border-neutral-800 ${className}`}
    >
      {/* Dual-Stage Studio View: Left = Real 3D Exercise GIF (or vector fallback) | Right = Live 3D Anatomical Muscle Activator */}
      <div className="grid grid-cols-12 items-center h-48 sm:h-52">
        {/* Left: Real 3D Exercise GIF or Apparatus Biomechanics */}
        <div className={`col-span-7 h-full relative ${media ? 'bg-white flex items-center justify-center p-1.5' : ''}`}>
          {media ? (
            <img
              src={playing ? media.gifUrl : media.imgUrl}
              alt={`Demonstração animada de ${exerciseName ?? animationType}`}
              className="w-full h-full object-contain select-none"
            />
          ) : (
            <svg
              viewBox="0 0 280 172"
              className="w-full h-full select-none"
              aria-label={`Demonstração animada de ${animationType}`}
            >
              <defs>
                <pattern id="grid-app" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1F1F1F" strokeWidth="0.6" />
                </pattern>
              </defs>
              <rect width="280" height="172" fill="url(#grid-app)" opacity="0.65" />
              {renderScene()}
            </svg>
          )}
        </div>

        {/* Right: Synchronized 3D Reference Model with Live Orange Muscle Activation */}
        <div className="col-span-5 h-full relative border-l border-neutral-900 bg-black flex flex-col items-center justify-center overflow-hidden">
          {primaryMuscle === 'Cardio' ? (
            <svg viewBox="0 0 100 100" className="w-24 h-24">
              <path
                d="M50 76 C50 76 22 59 22 39 C22 28 31 21 40 24 C45 26 48 30 50 34 C52 30 55 26 60 24 C69 21 78 28 78 39 C78 59 50 76 50 76 Z"
                fill="#FF6B00"
                fillOpacity={0.2 + t * 0.5}
                stroke="#FF6B00"
                strokeWidth="2.5"
                style={{
                  transformOrigin: '50px 50px',
                  transform: `scale(${1 + t * 0.1})`,
                }}
              />
            </svg>
          ) : (
            <svg viewBox={region.crop} className="w-full h-full select-none">
              <defs>
                <filter id="live-3d-white">
                  <feColorMatrix
                    type="matrix"
                    values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
                  />
                </filter>
                <filter id="live-3d-feather" x="-15%" y="-15%" width="130%" height="130%">
                  <feGaussianBlur stdDeviation="1.4" />
                </filter>
                <mask id="live-3d-mask">
                  <image
                    href={anatomyImgSrc}
                    x="0"
                    y="0"
                    width="320"
                    height="680"
                    preserveAspectRatio="xMidYMid meet"
                    filter="url(#live-3d-white)"
                  />
                </mask>
              </defs>
              <g
                style={{
                  transformOrigin: '160px 300px',
                  transform: `translateY(${anatomyShiftY}px) scale(${anatomyScale})`,
                }}
              >
                <image
                  href={anatomyImgSrc}
                  x="0"
                  y="0"
                  width="320"
                  height="680"
                  preserveAspectRatio="xMidYMid meet"
                />
                <g mask="url(#live-3d-mask)">
                  {region.paths.map((d, idx) => (
                    <g key={idx}>
                      <path
                        d={d}
                        fill="#FF6B00"
                        fillOpacity={muscleOpacity * 0.95}
                        style={{ mixBlendMode: 'multiply' }}
                        filter="url(#live-3d-feather)"
                      />
                      <path
                        d={d}
                        fill="#FF6B00"
                        fillOpacity={muscleOpacity * 0.25}
                        style={{ mixBlendMode: 'screen' }}
                        filter="url(#live-3d-feather)"
                      />
                    </g>
                  ))}
                </g>
              </g>
            </svg>
          )}

          {/* Live Activation Meter */}
          <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/85 border border-orange-500/40 text-[9px] font-black text-orange-400">
            Ativação {activationPct}%
          </div>
        </div>
      </div>

      {/* Top Left Muscle & Phase Badges */}
      <div className="absolute top-2 left-2 flex items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black text-orange-400 border border-orange-500/40 backdrop-blur-md ${
            media ? 'bg-black/85' : 'bg-orange-500/20'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          {primaryMuscle}
        </span>
        {!media && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/85 text-neutral-300 border border-neutral-800">
            {isConcentric ? 'Contração' : 'Retorno'}
          </span>
        )}
      </div>

      {/* Bottom Controls */}
      {showControls && (
        <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/90 backdrop-blur-md px-2 py-1 rounded-full border border-neutral-800">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="p-1 text-white hover:text-orange-400 transition-colors"
            title={playing ? 'Pausar demonstração' : 'Reproduzir demonstração'}
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          {!media &&
            [0.5, 1, 1.5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold transition-colors ${
                  speed === s
                    ? 'bg-orange-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {s}x
              </button>
            ))}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { AnatomyGender, CustomAnatomyModels, MuscleGroup } from '../types';

interface MuscleAvatarProps {
  muscle: MuscleGroup;
  gender?: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  size?: number;
  active?: boolean;
}

export function resolveAnatomyImage(
  gender: AnatomyGender,
  side: 'front' | 'back',
  customAnatomy?: CustomAnatomyModels
): string {
  if (gender === 'male' && side === 'front' && customAnatomy?.maleFront) return customAnatomy.maleFront;
  if (gender === 'male' && side === 'back' && customAnatomy?.maleBack) return customAnatomy.maleBack;
  if (gender === 'female' && side === 'front' && customAnatomy?.femaleFront) return customAnatomy.femaleFront;
  if (gender === 'female' && side === 'back' && customAnatomy?.femaleBack) return customAnatomy.femaleBack;
  return `/anatomy/${gender}-${side}.png`;
}

// Precision-calibrated highlight zones on the 320x680 normalized 3D figures
interface HighlightRegion {
  view: 'front' | 'back';
  crop: string; // viewBox for zoomed thumbnail
  paths: string[]; // SVG paths in 320x680 space
}

export function getMuscleRegion(muscle: MuscleGroup, gender: AnatomyGender): HighlightRegion {
  const isF = gender === 'female';

  switch (muscle) {
    case 'Peito':
      return {
        view: 'front',
        crop: isF ? '55 110 210 180' : '45 100 230 190',
        paths: isF
          ? [
              'M158 148 C135 142 110 156 112 184 C115 204 142 208 156 192 Z',
              'M162 148 C185 142 210 156 208 184 C205 204 178 208 164 192 Z',
            ]
          : [
              'M157 132 C125 124 98 140 104 172 C110 194 142 198 156 180 Z',
              'M163 132 C195 124 222 140 216 172 C210 194 178 198 164 180 Z',
            ],
      };

    case 'Ombros':
      return {
        view: 'front',
        crop: isF ? '55 100 210 175' : '38 95 244 185',
        paths: isF
          ? [
              'M118 134 C94 138 84 158 92 184 C104 184 114 166 122 146 Z',
              'M202 134 C226 138 236 158 228 184 C216 184 206 166 198 146 Z',
            ]
          : [
              'M114 122 C80 124 64 150 74 184 C92 184 106 162 118 138 Z',
              'M206 122 C240 124 256 150 246 184 C228 184 214 162 202 138 Z',
            ],
      };

    case 'Bíceps':
      return {
        view: 'front',
        crop: isF ? '55 135 210 190' : '35 125 250 200',
        paths: isF
          ? [
              'M92 184 C84 206 86 232 96 248 C108 244 114 216 108 186 Z',
              'M228 184 C236 206 234 232 224 248 C212 244 206 216 212 186 Z',
            ]
          : [
              'M74 178 C64 206 66 236 82 252 C98 244 108 212 100 176 Z',
              'M246 178 C256 206 254 236 238 252 C222 244 212 212 220 176 Z',
            ],
      };

    case 'Antebraço':
      return {
        view: 'front',
        crop: isF ? '50 215 220 190' : '30 210 260 200',
        paths: isF
          ? [
              'M84 246 C76 276 74 308 82 328 C94 324 102 288 100 248 Z',
              'M236 246 C244 276 246 308 238 328 C226 324 218 288 220 248 Z',
            ]
          : [
              'M66 244 C50 278 48 314 60 338 C76 332 90 292 86 248 Z',
              'M254 244 C270 278 272 314 260 338 C244 332 230 292 234 248 Z',
            ],
      };

    case 'Abdômen':
      return {
        view: 'front',
        crop: isF ? '75 180 170 185' : '65 175 190 195',
        paths: isF
          ? [
              'M132 198 H188 L184 316 C172 328 148 328 136 316 Z',
            ]
          : [
              'M126 192 H194 L188 318 C174 332 146 332 132 318 Z',
            ],
      };

    case 'Costas':
      return {
        view: 'back',
        crop: isF ? '55 110 210 205' : '42 105 236 215',
        paths: isF
          ? [
              'M142 126 H178 L206 164 L186 266 H134 L114 164 Z',
            ]
          : [
              'M136 116 H184 L218 164 L194 276 H126 L102 164 Z',
            ],
      };

    case 'Tríceps':
      return {
        view: 'back',
        crop: isF ? '50 135 220 190' : '35 125 250 200',
        paths: isF
          ? [
              'M92 178 C82 204 82 234 94 252 C106 246 110 214 106 180 Z',
              'M228 178 C238 204 238 234 226 252 C214 246 210 214 214 180 Z',
            ]
          : [
              'M76 172 C62 204 64 238 80 256 C96 248 104 212 98 174 Z',
              'M244 172 C258 204 256 238 240 256 C224 248 216 212 222 174 Z',
            ],
      };

    case 'Glúteos':
      return {
        view: 'back',
        crop: isF ? '60 265 200 180' : '60 270 200 180',
        paths: isF
          ? [
              'M114 300 C98 326 106 368 134 374 C154 376 160 356 159 332 C158 308 136 296 114 300 Z',
              'M206 300 C222 326 214 368 186 374 C166 376 160 356 161 332 C162 308 184 296 206 300 Z',
            ]
          : [
              'M118 302 C104 328 112 366 138 370 C154 372 160 354 159 332 C158 310 138 298 118 302 Z',
              'M202 302 C216 328 208 366 182 370 C166 372 160 354 161 332 C162 310 182 298 202 302 Z',
            ],
      };

    case 'Pernas':
      return {
        view: 'front',
        crop: isF ? '55 290 210 215' : '45 285 230 220',
        paths: isF
          ? [
              'M114 304 C98 352 104 422 122 468 C138 472 150 446 154 402 C156 356 146 318 132 302 Z',
              'M206 304 C222 352 216 422 198 468 C182 472 170 446 166 402 C164 356 174 318 188 302 Z',
            ]
          : [
              'M112 300 C88 354 94 424 116 472 C136 476 150 444 154 398 C156 352 146 316 132 298 Z',
              'M208 300 C232 354 226 424 204 472 C184 476 170 444 166 398 C164 352 174 316 188 298 Z',
            ],
      };

    case 'Panturrilhas':
    default:
      return {
        view: 'back',
        crop: isF ? '65 460 190 190' : '55 455 210 195',
        paths: isF
          ? [
              'M116 486 C104 516 108 558 124 584 C138 584 146 546 144 504 Z',
              'M204 486 C216 516 212 558 196 584 C182 584 174 546 176 504 Z',
            ]
          : [
              'M108 482 C92 518 98 564 118 592 C136 592 144 548 140 500 Z',
              'M212 482 C228 518 222 564 202 592 C184 592 176 548 180 500 Z',
            ],
      };
  }
}

/**
 * High-detail 3D Male / Female anatomical thumbnail with orange target muscle glow.
 */
export const MuscleAvatar: React.FC<MuscleAvatarProps> = ({
  muscle,
  gender = 'male',
  customAnatomy,
  size = 64,
  active = false,
}) => {
  if (muscle === 'Cardio') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="#0D0D0D"
          stroke={active ? '#FF6B00' : '#262626'}
          strokeWidth="2"
        />
        <path
          d="M50 76 C50 76 22 59 22 39 C22 28 31 21 40 24 C45 26 48 30 50 34 C52 30 55 26 60 24 C69 21 78 28 78 39 C78 59 50 76 50 76 Z"
          fill="#FF6B00"
          fillOpacity="0.22"
          stroke="#FF6B00"
          strokeWidth="2.5"
        />
        <path
          d="M18 52 H35 L41 34 L49 66 L56 44 L61 52 H82"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  const region = getMuscleRegion(muscle, gender);
  const imgSrc = resolveAnatomyImage(gender, region.view, customAnatomy);
  const filterId = `glow-${muscle}-${gender}`;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center"
    >
      <svg viewBox={region.crop} className="w-full h-full select-none">
        <defs>
          <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <image
          href={imgSrc}
          x="0"
          y="0"
          width="320"
          height="680"
          preserveAspectRatio="xMidYMid meet"
        />
        {region.paths.map((d, idx) => (
          <path
            key={idx}
            d={d}
            fill="#FF6B00"
            fillOpacity="0.58"
            style={{ mixBlendMode: 'multiply' }}
            filter={`url(#${filterId})`}
          />
        ))}
        {/* Bright subtle highlight rim so orange pops even on dark shadows */}
        {region.paths.map((d, idx) => (
          <path
            key={`rim-${idx}`}
            d={d}
            fill="#FF6B00"
            fillOpacity="0.28"
            style={{ mixBlendMode: 'screen' }}
          />
        ))}
      </svg>
    </div>
  );
};

interface FullBodyMapProps {
  gender?: AnatomyGender;
  customAnatomy?: CustomAnatomyModels;
  selectedMuscle?: MuscleGroup | null;
  onSelectMuscle?: (m: MuscleGroup) => void;
  recoveryMap?: Partial<Record<MuscleGroup, number>>;
}

const FRONT_MUSCLES: MuscleGroup[] = [
  'Ombros',
  'Peito',
  'Bíceps',
  'Antebraço',
  'Abdômen',
  'Pernas',
];
const BACK_MUSCLES: MuscleGroup[] = ['Costas', 'Tríceps', 'Glúteos', 'Panturrilhas'];

/**
 * Full-Body 3D Male & Female Anatomical Front & Back Map
 * Preserves realistic 3D muscle striations while overlaying clickable/heatmap orange zones!
 */
export const FullBodyMap: React.FC<FullBodyMapProps> = ({
  gender = 'male',
  customAnatomy,
  selectedMuscle,
  onSelectMuscle,
  recoveryMap,
}) => {
  const getOverlayStyle = (m: MuscleGroup) => {
    if (recoveryMap) {
      const pct = recoveryMap[m] ?? 100;
      if (pct < 55) return { fill: '#FF6B00', opacity: 0.72 }; // Fadiga intensa
      if (pct < 85) return { fill: '#FB923C', opacity: 0.45 }; // Recuperando
      return { fill: '#FFFFFF', opacity: 0.0 }; // Pronto (mostra modelo natural limpo)
    }
    if (selectedMuscle === m) {
      return { fill: '#FF6B00', opacity: 0.68 };
    }
    return { fill: '#FF6B00', opacity: 0.0 };
  };

  const renderFigure = (side: 'front' | 'back', label: string, muscles: MuscleGroup[]) => {
    const imgSrc = resolveAnatomyImage(gender, side, customAnatomy);
    return (
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">
          {label}
        </span>
        <svg viewBox="0 0 320 680" className="w-36 sm:w-40 h-72 select-none">
          <image
            href={imgSrc}
            x="0"
            y="0"
            width="320"
            height="680"
            preserveAspectRatio="xMidYMid meet"
          />
          {muscles.map((m) => {
            const region = getMuscleRegion(m, gender);
            const { fill, opacity } = getOverlayStyle(m);
            return (
              <g
                key={m}
                onClick={() => onSelectMuscle?.(m)}
                className={
                  onSelectMuscle
                    ? 'cursor-pointer group'
                    : ''
                }
              >
                {region.paths.map((d, i) => (
                  <g key={i}>
                    <path
                      d={d}
                      fill={fill}
                      fillOpacity={opacity}
                      style={{ mixBlendMode: 'multiply' }}
                      className={
                        onSelectMuscle
                          ? 'transition-all hover:fill-[#FF6B00] hover:fill-opacity-60'
                          : 'transition-all'
                      }
                    />
                    {opacity > 0 && (
                      <path
                        d={d}
                        fill={fill}
                        fillOpacity={opacity * 0.45}
                        style={{ mixBlendMode: 'screen' }}
                      />
                    )}
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-2 gap-2 items-center justify-items-center py-1">
      {renderFigure('front', 'Frente', FRONT_MUSCLES)}
      {renderFigure('back', 'Costas', BACK_MUSCLES)}
    </div>
  );
};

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
  if (gender === 'male' && side === 'front' && customAnatomy?.maleFront)
    return customAnatomy.maleFront;
  if (gender === 'male' && side === 'back' && customAnatomy?.maleBack)
    return customAnatomy.maleBack;
  if (gender === 'female' && side === 'front' && customAnatomy?.femaleFront)
    return customAnatomy.femaleFront;
  if (gender === 'female' && side === 'back' && customAnatomy?.femaleBack)
    return customAnatomy.femaleBack;
  return `/anatomy/${gender}-${side}.png`;
}

// Precision-calibrated multi-head anatomical paths on the 320x680 normalized 3D figures
export interface HighlightRegion {
  view: 'front' | 'back';
  crop: string;
  paths: string[];
}

export function getMuscleRegion(
  muscle: MuscleGroup,
  gender: AnatomyGender
): HighlightRegion {
  const isF = gender === 'female';

  switch (muscle) {
    case 'Peito':
      return {
        view: 'front',
        crop: isF ? '68 118 184 135' : '62 110 196 142',
        paths: isF
          ? [
              // Left & right pectoral fan separated at sternum
              'M157 148 C139 144 114 156 112 180 C112 198 138 206 155 194 C158 180 158 160 157 148 Z',
              'M163 148 C181 144 206 156 208 180 C208 198 182 206 165 194 C162 180 162 160 163 148 Z',
            ]
          : [
              'M157 132 C132 126 104 138 104 166 C106 188 138 194 156 180 C158 164 158 144 157 132 Z',
              'M163 132 C188 126 216 138 216 166 C214 188 182 194 164 180 C162 164 162 144 163 132 Z',
            ],
      };

    case 'Ombros':
      return {
        view: 'front',
        crop: isF ? '62 108 196 136' : '46 100 228 148',
        paths: isF
          ? [
              // Distinct outer deltoid caps (do not spill into chest or neck)
              'M116 136 C96 138 88 156 93 179 C103 176 111 161 118 144 Z',
              'M204 136 C224 138 232 156 227 179 C217 176 209 161 202 144 Z',
            ]
          : [
              'M112 123 C82 124 68 146 74 176 C89 173 102 156 114 134 Z',
              'M208 123 C238 124 252 146 246 176 C231 173 218 156 206 134 Z',
            ],
      };

    case 'Bíceps':
      return {
        view: 'front',
        crop: isF ? '60 150 200 145' : '44 146 232 155',
        paths: isF
          ? [
              // Inner front bicep bellies only
              'M95 182 C88 202 90 226 98 240 C107 234 111 210 107 185 Z',
              'M225 182 C232 202 230 226 222 240 C213 234 209 210 213 185 Z',
            ]
          : [
              'M77 176 C68 200 71 226 84 242 C97 234 104 208 98 176 Z',
              'M243 176 C252 200 249 226 236 242 C223 234 216 208 222 176 Z',
            ],
      };

    case 'Antebraço':
      return {
        view: 'front',
        crop: isF ? '55 225 210 150' : '34 220 252 155',
        paths: isF
          ? [
              // Forearm brachioradialis/flexors stopping cleanly at wrist
              'M88 244 C80 270 79 298 85 316 C94 312 100 282 98 248 Z',
              'M232 244 C240 270 241 298 235 316 C226 312 220 282 222 248 Z',
            ]
          : [
              'M69 242 C54 272 52 302 62 324 C76 318 87 284 85 246 Z',
              'M251 242 C266 272 268 302 258 324 C244 318 233 284 235 246 Z',
            ],
      };

    case 'Abdômen':
      return {
        view: 'front',
        crop: isF ? '88 188 144 156' : '82 182 156 164',
        paths: isF
          ? [
              // 6 distinct sculpted rectus abdominis blocks separated cleanly!
              'M138 204 C144 202 154 202 157 206 V222 C152 224 143 224 138 220 Z',
              'M182 204 C176 202 166 202 163 206 V222 C168 224 177 224 182 220 Z',
              'M139 227 C144 225 154 225 157 229 V246 C152 248 143 248 139 244 Z',
              'M181 227 C176 225 166 225 163 229 V246 C168 248 177 248 181 244 Z',
              'M140 251 C145 249 154 249 157 253 V298 C150 296 143 282 140 264 Z',
              'M180 251 C175 249 166 249 163 253 V298 C170 296 177 282 180 264 Z',
            ]
          : [
              // Male 6-pack blocks with crisp linea alba & tendinous inscriptions
              'M133 192 C140 190 153 190 157 195 V217 C151 219 140 219 134 215 Z',
              'M187 192 C180 190 167 190 163 195 V217 C169 219 180 219 186 215 Z',
              'M135 222 C141 220 153 220 157 224 V245 C151 247 141 247 135 243 Z',
              'M185 222 C179 220 167 220 163 224 V245 C169 247 179 247 185 243 Z',
              'M137 250 C143 248 153 248 157 252 V302 C148 299 141 284 137 265 Z',
              'M183 250 C177 248 167 248 163 252 V302 C172 299 179 284 183 265 Z',
            ],
      };

    case 'Costas':
      return {
        view: 'back',
        crop: isF ? '68 118 184 175' : '56 108 208 188',
        paths: isF
          ? [
              // Upper/Mid Trapezius left & right
              'M157 132 L134 148 L155 204 L157 198 Z',
              'M163 132 L186 148 L165 204 L163 198 Z',
              // Left & Right Latissimus Dorsi wings
              'M118 176 C132 180 146 196 154 224 L148 258 C134 244 123 216 118 176 Z',
              'M202 176 C188 180 174 196 166 224 L172 258 C186 244 197 216 202 176 Z',
            ]
          : [
              // Male Trapezius separated at spine
              'M157 118 L124 142 L154 212 L157 204 Z',
              'M163 118 L196 142 L166 212 L163 204 Z',
              // Male V-taper Lats left & right
              'M104 176 C122 182 142 200 153 230 L145 270 C126 254 111 222 104 176 Z',
              'M216 176 C198 182 178 200 167 230 L175 270 C194 254 209 222 216 176 Z',
            ],
      };

    case 'Tríceps':
      return {
        view: 'back',
        crop: isF ? '58 150 204 145' : '42 146 236 155',
        paths: isF
          ? [
              // Distinct lateral + long tricep heads on back of upper arms
              'M95 178 C86 200 88 226 97 242 C106 236 109 208 106 180 Z',
              'M225 178 C234 200 232 226 223 242 C214 236 211 208 214 180 Z',
            ]
          : [
              'M77 172 C65 198 67 228 82 246 C96 238 102 206 96 172 Z',
              'M243 172 C255 198 253 228 238 246 C224 238 218 206 224 172 Z',
            ],
      };

    case 'Glúteos':
      return {
        view: 'back',
        crop: isF ? '74 274 172 135' : '74 274 172 135',
        paths: isF
          ? [
              // Separated left & right gluteus maximus with midline cleft
              'M118 298 C103 320 109 356 136 364 C153 366 158 350 158 328 C157 306 138 294 118 298 Z',
              'M202 298 C217 320 211 356 184 364 C167 366 162 350 162 328 C163 306 182 294 202 298 Z',
            ]
          : [
              'M120 294 C106 318 113 354 139 360 C153 362 158 346 158 326 C157 304 140 290 120 294 Z',
              'M200 294 C214 318 207 354 181 360 C167 362 162 346 162 326 C163 304 180 290 200 294 Z',
            ],
      };

    case 'Pernas':
      return {
        view: 'front',
        crop: isF ? '72 295 176 175' : '64 290 192 182',
        paths: isF
          ? [
              // Left quad: rectus femoris + vastus lateralis + medialis stopping above knee
              'M114 316 C104 358 109 412 124 446 C137 448 147 426 150 388 C151 352 141 322 128 310 Z',
              'M206 316 C216 358 211 412 196 446 C183 448 173 426 170 388 C169 352 179 322 192 310 Z',
            ]
          : [
              'M111 312 C94 356 99 414 118 446 C135 448 147 422 151 386 C152 348 142 320 128 306 Z',
              'M209 312 C226 356 221 414 202 446 C185 448 173 422 169 386 C168 348 178 320 192 306 Z',
            ],
      };

    case 'Panturrilhas':
    default:
      return {
        view: 'back',
        crop: isF ? '76 462 168 145' : '68 458 184 150',
        paths: isF
          ? [
              // Left leg: distinct lateral + medial gastrocnemius heads!
              'M118 486 C108 506 108 534 117 552 C123 552 126 534 126 508 C126 496 123 488 118 486 Z',
              'M129 488 C128 510 129 536 135 554 C142 548 145 524 142 500 C139 490 134 486 129 488 Z',
              // Right leg: distinct medial + lateral gastrocnemius heads!
              'M191 488 C192 510 191 536 185 554 C178 548 175 524 178 500 C181 490 186 486 191 488 Z',
              'M202 486 C212 506 212 534 203 552 C197 552 194 534 194 508 C194 496 197 488 202 486 Z',
            ]
          : [
              // Male Left leg: distinct lateral + medial gastrocnemius heads!
              'M108 480 C94 504 94 536 105 556 C112 554 116 532 116 504 C116 490 113 482 108 480 Z',
              'M119 484 C118 508 120 538 128 558 C137 550 141 524 137 498 C133 486 126 482 119 484 Z',
              // Male Right leg: distinct medial + lateral gastrocnemius heads!
              'M201 484 C202 508 200 538 192 558 C183 550 179 524 183 498 C187 486 194 482 201 484 Z',
              'M212 480 C226 504 226 536 215 556 C208 554 204 532 204 504 C204 490 207 482 212 480 Z',
            ],
      };
  }
}

/**
 * Precision alpha-masked 3D anatomical thumbnail:
 * Zero orange bleed outside the body contour; preserves dark 3D muscle crevices!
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
  const safeId = `${muscle.replace(/[^a-zA-Z0-9]/g, '')}-${gender}`;
  const maskId = `body-mask-${safeId}`;
  const whiteFilterId = `alpha-white-${safeId}`;
  const featherId = `feather-${safeId}`;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative rounded-xl overflow-hidden bg-black flex items-center justify-center"
    >
      <svg viewBox={region.crop} className="w-full h-full select-none">
        <defs>
          {/* Convert PNG alpha channel to solid white mask so ZERO orange ever spills outside the body */}
          <filter id={whiteFilterId}>
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
            />
          </filter>
          <filter id={featherId} x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="1.4" />
          </filter>
          <mask id={maskId}>
            <image
              href={imgSrc}
              x="0"
              y="0"
              width="320"
              height="680"
              preserveAspectRatio="xMidYMid meet"
              filter={`url(#${whiteFilterId})`}
            />
          </mask>
        </defs>

        {/* Base 3D Anatomical Render */}
        <image
          href={imgSrc}
          x="0"
          y="0"
          width="320"
          height="680"
          preserveAspectRatio="xMidYMid meet"
        />

        {/* Alpha-clipped precision orange tint preserving every 3D muscle fiber & dark crevice */}
        <g mask={`url(#${maskId})`}>
          {region.paths.map((d, idx) => (
            <g key={idx}>
              <path
                d={d}
                fill="#FF6B00"
                fillOpacity="0.82"
                style={{ mixBlendMode: 'multiply' }}
                filter={`url(#${featherId})`}
              />
              <path
                d={d}
                fill="#FF6B00"
                fillOpacity="0.22"
                style={{ mixBlendMode: 'screen' }}
                filter={`url(#${featherId})`}
              />
            </g>
          ))}
        </g>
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
 * Full-Body 3D Male & Female Anatomical Map with exact alpha-mask clipping.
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
      if (pct < 55) return { fill: '#FF6B00', opacity: 0.85 };
      if (pct < 85) return { fill: '#FB923C', opacity: 0.52 };
      return { fill: '#FFFFFF', opacity: 0.0 };
    }
    if (selectedMuscle === m) {
      return { fill: '#FF6B00', opacity: 0.85 };
    }
    return { fill: '#FF6B00', opacity: 0.0 };
  };

  const renderFigure = (side: 'front' | 'back', label: string, muscles: MuscleGroup[]) => {
    const imgSrc = resolveAnatomyImage(gender, side, customAnatomy);
    const maskId = `full-mask-${gender}-${side}`;
    const whiteId = `full-white-${gender}-${side}`;
    const featherId = `full-feather-${gender}-${side}`;

    return (
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-neutral-400 mb-1">
          {label}
        </span>
        <svg viewBox="0 0 320 680" className="w-36 sm:w-40 h-72 select-none">
          <defs>
            <filter id={whiteId}>
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0"
              />
            </filter>
            <filter id={featherId} x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="1.4" />
            </filter>
            <mask id={maskId}>
              <image
                href={imgSrc}
                x="0"
                y="0"
                width="320"
                height="680"
                preserveAspectRatio="xMidYMid meet"
                filter={`url(#${whiteId})`}
              />
            </mask>
          </defs>

          <image
            href={imgSrc}
            x="0"
            y="0"
            width="320"
            height="680"
            preserveAspectRatio="xMidYMid meet"
          />

          <g mask={`url(#${maskId})`}>
            {muscles.map((m) => {
              const region = getMuscleRegion(m, gender);
              const { fill, opacity } = getOverlayStyle(m);
              return (
                <g
                  key={m}
                  onClick={() => onSelectMuscle?.(m)}
                  className={onSelectMuscle ? 'cursor-pointer' : ''}
                >
                  {region.paths.map((d, i) => (
                    <g key={i}>
                      <path
                        d={d}
                        fill={fill}
                        fillOpacity={opacity}
                        style={{ mixBlendMode: 'multiply' }}
                        filter={`url(#${featherId})`}
                        className={
                          onSelectMuscle
                            ? 'transition-all hover:fill-[#FF6B00] hover:fill-opacity-80'
                            : 'transition-all'
                        }
                      />
                      {opacity > 0 && (
                        <path
                          d={d}
                          fill={fill}
                          fillOpacity={opacity * 0.25}
                          style={{ mixBlendMode: 'screen' }}
                          filter={`url(#${featherId})`}
                        />
                      )}
                    </g>
                  ))}
                </g>
              );
            })}
          </g>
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

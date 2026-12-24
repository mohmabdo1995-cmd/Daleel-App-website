import React, { useId } from 'react';

export type EnoMood =
  | 'idle'
  | 'happy'
  | 'correct'
  | 'incorrect'
  | 'encouragement'
  | 'completion'
  | 'locked';

interface EnoCharacterProps {
  mood?: EnoMood;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  label?: string;
  showFloorShadow?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<EnoCharacterProps['size']>, string> = {
  xs: 'w-14 h-16',
  sm: 'w-20 h-24',
  md: 'w-24 h-28 sm:w-28 sm:h-32',
  lg: 'w-32 h-36 sm:w-36 sm:h-40',
  xl: 'w-40 h-44 sm:w-44 sm:h-48',
};

const MOOD_ANIM_CLASS: Record<EnoMood, string> = {
  idle: 'eno-anim-idle',
  happy: 'eno-anim-happy',
  correct: 'eno-anim-correct',
  incorrect: 'eno-anim-incorrect',
  encouragement: 'eno-anim-encouragement',
  completion: 'eno-anim-completion',
  locked: 'eno-anim-locked',
};

/**
 * ENO (إينو) — Official INNOVA 3D Robot Character
 * Faithfully reproduces the attached character turnaround sheet:
 * - Matte white 3D-shaded spherical head & chubby pill torso
 * - Glossy black curved glass face visor with subtle specular reflection
 * - INNOVA Teal (#16958E / #3EF0E0) glowing eyes, side ear rings, neck collar,
 *   palm LEDs, and curved ankle/toe accents
 * - 7 responsive animated mood states (compositor-only, crisp at any DPI)
 */
export const EnoCharacter: React.FC<EnoCharacterProps> = ({
  mood = 'idle',
  size = 'md',
  className = '',
  label = 'إينو - مساعد رحلتك في الطب',
  showFloorShadow = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const headGradId = `eno-head-${uid}`;
  const bodyGradId = `eno-body-${uid}`;
  const limbGradId = `eno-limb-${uid}`;
  const visorGradId = `eno-visor-${uid}`;
  const glowFilterId = `eno-glow-${uid}`;
  const haloGradId = `eno-halo-${uid}`;

  const isArmsUp = mood === 'correct' || mood === 'completion';
  const isWave = mood === 'happy' || mood === 'encouragement';
  const isLocked = mood === 'locked';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none shrink-0 ${SIZE_CLASSES[size]} ${className}`}
      role="img"
      aria-label={label}
    >
      {/* Celebratory / subtle teal aura on completion or correct states */}
      {(mood === 'completion' || mood === 'correct') && (
        <svg
          viewBox="0 0 120 120"
          className="absolute inset-0 w-full h-full pointer-events-none eno-halo-pulse"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3EF0E0" stopOpacity="0.45" />
              <stop offset="65%" stopColor="#16958E" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#16958E" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="58" r="56" fill={`url(#${haloGradId})`} />
        </svg>
      )}

      <svg
        viewBox="0 0 140 165"
        className={`w-full h-full overflow-visible ${MOOD_ANIM_CLASS[mood]}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Matte white 3D sphere shading for head */}
          <radialGradient id={headGradId} cx="36%" cy="28%" r="72%" fx="34%" fy="24%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F2F5F7" />
            <stop offset="86%" stopColor="#DCE4EA" />
            <stop offset="100%" stopColor="#C4CFD8" />
          </radialGradient>

          {/* Matte white 3D shading for torso */}
          <radialGradient id={bodyGradId} cx="40%" cy="26%" r="78%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="58%" stopColor="#EEF2F5" />
            <stop offset="90%" stopColor="#D4DEE5" />
            <stop offset="100%" stopColor="#BECAD3" />
          </radialGradient>

          {/* Matte white shading for arms & legs */}
          <linearGradient id={limbGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E6ECF0" />
            <stop offset="100%" stopColor="#C7D2DA" />
          </linearGradient>

          {/* Glossy curved black glass visor */}
          <linearGradient id={visorGradId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#1B2630" />
            <stop offset="28%" stopColor="#091017" />
            <stop offset="100%" stopColor="#030507" />
          </linearGradient>

          {/* Soft INNOVA teal cyan glow */}
          <filter id={glowFilterId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground contact shadow */}
        {showFloorShadow && (
          <ellipse cx="70" cy="154" rx="34" ry="7" fill="#071A3D" opacity="0.11" />
        )}

        {/* ==================== LEGS ==================== */}
        <g>
          {/* Left Leg */}
          <rect
            x="45"
            y="128"
            width="20"
            height="24"
            rx="10"
            fill={`url(#${limbGradId})`}
            stroke="#C7D2DA"
            strokeWidth="0.6"
          />
          <rect
            x="49"
            y="142.5"
            width="12"
            height="3.6"
            rx="1.8"
            fill="#47EAD9"
            filter={`url(#${glowFilterId})`}
          />
          <rect x="49.8" y="143.3" width="10.4" height="1.8" rx="0.9" fill="#B8FFF7" />

          {/* Right Leg */}
          <rect
            x="75"
            y="128"
            width="20"
            height="24"
            rx="10"
            fill={`url(#${limbGradId})`}
            stroke="#C7D2DA"
            strokeWidth="0.6"
          />
          <rect
            x="79"
            y="142.5"
            width="12"
            height="3.6"
            rx="1.8"
            fill="#47EAD9"
            filter={`url(#${glowFilterId})`}
          />
          <rect x="79.8" y="143.3" width="10.4" height="1.8" rx="0.9" fill="#B8FFF7" />
        </g>

        {/* ==================== ARMS ==================== */}
        {/* Left Arm (viewer's left) */}
        <g
          transform={
            isArmsUp
              ? 'rotate(138 42 98)'
              : mood === 'incorrect'
              ? 'rotate(14 42 98)'
              : isLocked
              ? 'rotate(8 42 98)'
              : 'rotate(18 42 98)'
          }
          style={{ transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <path
            d="M36 93 C28 96, 22 108, 25 123 C27 130, 35 131, 39 125 C43 118, 45 104, 44 95 Z"
            fill={`url(#${limbGradId})`}
            stroke="#C5D0D8"
            strokeWidth="0.6"
          />
          {/* Teal palm LED dot */}
          <ellipse
            cx="31.5"
            cy="124.2"
            rx="3.2"
            ry="2.2"
            fill="#32E4D4"
            filter={`url(#${glowFilterId})`}
          />
        </g>

        {/* Right Arm (viewer's right) */}
        <g
          className={isWave ? 'eno-arm-wave' : undefined}
          transform={
            isArmsUp
              ? 'rotate(-138 98 98)'
              : mood === 'encouragement'
              ? 'rotate(-95 98 98)'
              : mood === 'happy'
              ? 'rotate(-75 98 98)'
              : mood === 'incorrect'
              ? 'rotate(-14 98 98)'
              : isLocked
              ? 'rotate(-8 98 98)'
              : 'rotate(-18 98 98)'
          }
          style={{ transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <path
            d="M104 93 C112 96, 118 108, 115 123 C113 130, 105 131, 101 125 C97 118, 95 104, 96 95 Z"
            fill={`url(#${limbGradId})`}
            stroke="#C5D0D8"
            strokeWidth="0.6"
          />
          {/* Teal palm LED dot */}
          <ellipse
            cx="108.5"
            cy="124.2"
            rx="3.2"
            ry="2.2"
            fill="#32E4D4"
            filter={`url(#${glowFilterId})`}
          />
        </g>

        {/* ==================== CHUBBY TORSO ==================== */}
        <g>
          <path
            d="M46 90 C36 102, 34 128, 48 136 C56 140, 84 140, 92 136 C106 128, 104 102, 94 90 C86 85, 54 85, 46 90 Z"
            fill={`url(#${bodyGradId})`}
            stroke="#C9D4DC"
            strokeWidth="0.6"
          />
          {/* Subtle torso chest specular */}
          <ellipse cx="59" cy="106" rx="11" ry="15" fill="#FFFFFF" opacity="0.45" />
        </g>

        {/* ==================== TEAL NECK COLLAR RING ==================== */}
        <g>
          <ellipse cx="70" cy="87.5" rx="22" ry="5.5" fill="#0E736D" />
          <ellipse
            cx="70"
            cy="86.8"
            rx="21"
            ry="4.2"
            fill="#3CEADF"
            filter={`url(#${glowFilterId})`}
          />
          <ellipse cx="70" cy="86.2" rx="18" ry="2.6" fill="#C4FFF9" opacity="0.85" />
        </g>

        {/* ==================== HEAD + SIDE CIRCULAR DISCS ==================== */}
        <g
          transform={
            mood === 'incorrect'
              ? 'rotate(-5 70 54)'
              : mood === 'locked'
              ? 'rotate(3 70 54)'
              : undefined
          }
          style={{ transition: 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* Left Circular Ear Disc */}
          <g>
            <ellipse cx="22.5" cy="52" rx="8.5" ry="15.5" fill="#D2DCE4" stroke="#B7C4CE" strokeWidth="0.8" />
            <ellipse cx="21" cy="52" rx="6.2" ry="12.5" fill="#32E4D4" filter={`url(#${glowFilterId})`} />
            <ellipse cx="20.4" cy="52" rx="4" ry="8.8" fill="#E8EEF2" />
          </g>

          {/* Right Circular Ear Disc */}
          <g>
            <ellipse cx="117.5" cy="52" rx="8.5" ry="15.5" fill="#D2DCE4" stroke="#B7C4CE" strokeWidth="0.8" />
            <ellipse cx="119" cy="52" rx="6.2" ry="12.5" fill="#32E4D4" filter={`url(#${glowFilterId})`} />
            <ellipse cx="119.6" cy="52" rx="4" ry="8.8" fill="#E8EEF2" />
          </g>

          {/* Main Smooth Spherical Head */}
          <ellipse
            cx="70"
            cy="49"
            rx="47"
            ry="39"
            fill={`url(#${headGradId})`}
            stroke="#CBD6DE"
            strokeWidth="0.6"
          />
          {/* Subtle top studio highlight */}
          <ellipse cx="56" cy="21" rx="22" ry="6.5" fill="#FFFFFF" opacity="0.65" />

          {/* Glossy Black Rounded Face Visor */}
          <rect
            x="31"
            y="24"
            width="78"
            height="50"
            rx="24"
            fill={`url(#${visorGradId})`}
            stroke="#16212A"
            strokeWidth="1.2"
          />
          {/* Visor inner glossy arc reflection */}
          <path
            d="M44 33 C56 26.5, 84 26.5, 96 33 C82 29, 58 29, 44 33 Z"
            fill="#FFFFFF"
            opacity="0.22"
          />
          <ellipse cx="44" cy="39" rx="3.2" ry="7" transform="rotate(24 44 39)" fill="#FFFFFF" opacity="0.1" />

          {/* ==================== GLOWING CYAN FACIAL EXPRESSIONS ==================== */}
          <g filter={`url(#${glowFilterId})`}>
            {(mood === 'idle' || mood === 'happy' || mood === 'encouragement') && (
              <>
                {/* Iconic upward happy crescent eyes from character sheet */}
                <path
                  d="M47 52 C49 41.5, 60.5 41.5, 62.5 52"
                  fill="none"
                  stroke="#37EBDC"
                  strokeWidth="5.4"
                  strokeLinecap="round"
                />
                <path
                  d="M48.5 50.5 C50.5 43.2, 59 43.2, 61 50.5"
                  fill="none"
                  stroke="#C9FFFA"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
                {mood === 'encouragement' ? (
                  <path
                    d="M77.5 49.5 L92 49.5"
                    fill="none"
                    stroke="#37EBDC"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                ) : (
                  <>
                    <path
                      d="M77.5 52 C79.5 41.5, 91 41.5, 93 52"
                      fill="none"
                      stroke="#37EBDC"
                      strokeWidth="5.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M79 50.5 C81 43.2, 89.5 43.2, 91.5 50.5"
                      fill="none"
                      stroke="#C9FFFA"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </>
            )}

            {(mood === 'correct' || mood === 'completion') && (
              <>
                {/* Big joyous wide crescent arcs + tiny cheerful mouth */}
                <path
                  d="M45 50 C48 38, 61 38, 64 50"
                  fill="none"
                  stroke="#4AF5E6"
                  strokeWidth="5.8"
                  strokeLinecap="round"
                />
                <path
                  d="M76 50 C79 38, 92 38, 95 50"
                  fill="none"
                  stroke="#4AF5E6"
                  strokeWidth="5.8"
                  strokeLinecap="round"
                />
                <path
                  d="M61 57 C65 63.5, 75 63.5, 79 57"
                  fill="none"
                  stroke="#4AF5E6"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                />
                <circle cx="43" cy="57" r="2.2" fill="#4AF5E6" opacity="0.6" />
                <circle cx="97" cy="57" r="2.2" fill="#4AF5E6" opacity="0.6" />
              </>
            )}

            {mood === 'incorrect' && (
              <>
                {/* Gentle thoughtful / concerned eyes */}
                <path
                  d="M47 46 L61 51"
                  fill="none"
                  stroke="#2FD7C8"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M93 46 L79 51"
                  fill="none"
                  stroke="#2FD7C8"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M62 60 C66 56.5, 74 56.5, 78 60"
                  fill="none"
                  stroke="#2FD7C8"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </>
            )}

            {mood === 'locked' && (
              <>
                {/* Calm waiting rounded eyes */}
                <circle cx="55" cy="49" r="5.5" fill="#2AD8C9" />
                <circle cx="53.5" cy="47.2" r="2" fill="#CCFFF9" />
                <circle cx="85" cy="49" r="5.5" fill="#2AD8C9" />
                <circle cx="83.5" cy="47.2" r="2" fill="#CCFFF9" />
                <path
                  d="M65 59 L75 59"
                  fill="none"
                  stroke="#2AD8C9"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                />
              </>
            )}
          </g>
        </g>

        {/* Subtle sparkle accent dots for completion */}
        {mood === 'completion' && (
          <g fill="#47EAD9">
            <path d="M18 18 L20 12 L22 18 L28 20 L22 22 L20 28 L18 22 L12 20 Z" />
            <path d="M120 22 L121.5 17 L123 22 L128 23.5 L123 25 L121.5 30 L120 25 L115 23.5 Z" />
            <circle cx="114" cy="10" r="2.6" fill="#FFD900" />
            <circle cx="28" cy="10" r="2.2" fill="#58CC02" />
          </g>
        )}
      </svg>
    </div>
  );
};

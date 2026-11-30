import React from 'react';
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const SaraCharacter: React.FC<{
  scale?: number;
  mood?: 'happy' | 'thinking' | 'celebrating' | 'eating' | 'blowing';
  holdingMagnifier?: boolean;
}> = ({ scale = 1, mood = 'happy', holdingMagnifier = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Gentle breathing & idle sway
  const breathY = Math.sin((frame / fps) * 2.4) * 3;
  const blinkCycle = frame % (fps * 4);
  const isBlinking = blinkCycle >= fps * 3.85 && blinkCycle <= fps * 3.96;
  const waveAngle =
    mood === 'celebrating'
      ? Math.sin((frame / fps) * 9) * 22 - 35
      : mood === 'happy'
        ? Math.sin((frame / fps) * 3.2) * 8 - 8
        : 0;
  const headTilt =
    mood === 'thinking' ? 7 : Math.sin((frame / fps) * 1.4) * 2.5;

  return (
    <svg
      width={220 * scale}
      height={280 * scale}
      viewBox="0 0 220 280"
      fill="none"
      style={{ overflow: 'visible' }}
    >
      <g transform={`translate(0, ${breathY})`}>
        {/* Soft ground shadow */}
        <ellipse cx="110" cy="264" rx="56" ry="11" fill="rgba(15, 23, 42, 0.12)" />

        {/* Legs & Shoes */}
        <rect x="86" y="218" width="16" height="36" rx="8" fill="#475569" />
        <rect x="118" y="218" width="16" height="36" rx="8" fill="#475569" />
        <ellipse cx="92" cy="256" rx="15" ry="9" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <ellipse cx="128" cy="256" rx="15" ry="9" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />

        {/* Torso: White shirt + Explorer Vest */}
        <path
          d="M72 152 C72 138 148 138 148 152 L152 222 C152 228 68 228 68 222 Z"
          fill="#FFFFFF"
          stroke="#1E293B"
          strokeWidth="3"
        />
        {/* Green Explorer Vest */}
        <path
          d="M72 148 L96 148 L96 222 L68 222 Z"
          fill="#84CC16"
          stroke="#365314"
          strokeWidth="3"
        />
        <path
          d="M124 148 L148 148 L152 222 L124 222 Z"
          fill="#84CC16"
          stroke="#365314"
          strokeWidth="3"
        />
        {/* Vest pockets & badge */}
        <rect x="75" y="186" width="17" height="18" rx="3" fill="#A3E635" stroke="#365314" strokeWidth="2" />
        <rect x="128" y="186" width="17" height="18" rx="3" fill="#A3E635" stroke="#365314" strokeWidth="2" />
        <circle cx="137" cy="166" r="8" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />

        {/* Left Arm (holding magnifier or apple or waving) */}
        <g transform={`rotate(${waveAngle}, 74, 158)`}>
          <path
            d="M74 156 Q44 168 38 142"
            stroke="#FDBA74"
            strokeWidth="15"
            strokeLinecap="round"
          />
          <path
            d="M74 156 Q44 168 38 142"
            stroke="#9A3412"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
            opacity="0.35"
          />
          {holdingMagnifier && mood !== 'eating' && (
            <g transform="translate(14, 88)">
              <line x1="26" y1="54" x2="26" y2="34" stroke="#475569" strokeWidth="7" strokeLinecap="round" />
              <circle cx="26" cy="18" r="20" fill="#E0F2FE" stroke="#475569" strokeWidth="5" />
              <path d="M16 12 Q22 6 30 10" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          {mood === 'eating' && (
            <g transform="translate(24, 118)">
              <circle cx="16" cy="18" r="14" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
              <path d="M16 4 Q19 -2 24 2" stroke="#16A34A" strokeWidth="3" fill="none" />
              <path d="M24 12 C20 14 20 22 26 24" fill="#FEF3C7" />
            </g>
          )}
        </g>

        {/* Right Arm */}
        <g transform={`rotate(${mood === 'celebrating' ? -waveAngle : 0}, 146, 158)`}>
          <path
            d="M146 156 Q172 174 176 196"
            stroke="#FDBA74"
            strokeWidth="15"
            strokeLinecap="round"
          />
        </g>

        {/* Head Group */}
        <g transform={`rotate(${headTilt}, 110, 128)`}>
          {/* Back Pigtails */}
          <circle cx="56" cy="112" r="21" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <circle cx="164" cy="112" r="21" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <rect x="65" y="102" width="10" height="16" rx="4" fill="#EF4444" />
          <rect x="145" y="102" width="10" height="16" rx="4" fill="#EF4444" />

          {/* Neck & Face */}
          <rect x="100" y="128" width="20" height="20" rx="8" fill="#FDBA74" />
          <ellipse cx="110" cy="96" rx="46" ry="44" fill="#FED7AA" stroke="#78350F" strokeWidth="3" />

          {/* Hair Top Bangs */}
          <path
            d="M64 92 C64 48 156 48 156 92 C145 72 126 68 110 78 C94 68 75 72 64 92 Z"
            fill="#78350F"
            stroke="#451A03"
            strokeWidth="3"
          />

          {/* Cheeks */}
          <ellipse cx="83" cy="108" rx="8" ry="5" fill="#FB7185" opacity="0.35" />
          <ellipse cx="137" cy="108" rx="8" ry="5" fill="#FB7185" opacity="0.35" />

          {/* Eyes */}
          {isBlinking ? (
            <>
              <path d="M84 95 Q92 101 100 95" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M120 95 Q128 101 136 95" stroke="#1E293B" strokeWidth="3.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="92" cy="95" r="6" fill="#1E293B" />
              <circle cx="94" cy="93" r="2" fill="#FFFFFF" />
              <circle cx="128" cy="95" r="6" fill="#1E293B" />
              <circle cx="130" cy="93" r="2" fill="#FFFFFF" />
            </>
          )}

          {/* Mouth */}
          {mood === 'blowing' ? (
            <circle cx="115" cy="116" r="6" fill="#991B1B" stroke="#78350F" strokeWidth="2" />
          ) : mood === 'thinking' ? (
            <path d="M102 117 Q110 114 118 117" stroke="#78350F" strokeWidth="3.2" strokeLinecap="round" />
          ) : (
            <path
              d="M96 112 Q110 127 124 112 Z"
              fill="#EF4444"
              stroke="#78350F"
              strokeWidth="2.5"
            />
          )}
        </g>
      </g>
    </svg>
  );
};

export const PipRobot: React.FC<{
  scale?: number;
  mood?: 'happy' | 'curious' | 'walking' | 'battery';
}> = ({ scale = 1, mood = 'happy' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const hoverBob =
    mood === 'walking'
      ? Math.abs(Math.sin((frame / fps) * 6)) * -6
      : Math.sin((frame / fps) * 3) * 4;
  const wheelSpin = mood === 'walking' ? (frame * 8) % 360 : 0;
  const armWave = Math.sin((frame / fps) * 4.5) * 14;
  const blink = frame % (fps * 3.5) > fps * 3.38;

  return (
    <svg
      width={185 * scale}
      height={220 * scale}
      viewBox="0 0 185 220"
      fill="none"
      style={{ overflow: 'visible' }}
    >
      <ellipse cx="92" cy="206" rx="54" ry="10" fill="rgba(15, 23, 42, 0.14)" />

      <g transform={`translate(0, ${hoverBob})`}>
        {/* Antenna */}
        <line x1="92" y1="28" x2="92" y2="12" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        <circle cx="92" cy="10" r="6" fill="#FACC15" stroke="#0369A1" strokeWidth="2.5" />

        {/* Wheels */}
        <g transform={`rotate(${wheelSpin}, 62, 188)`}>
          <circle cx="62" cy="188" r="16" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <circle cx="62" cy="188" r="6" fill="#94A3B8" />
          <line x1="62" y1="174" x2="62" y2="202" stroke="#64748B" strokeWidth="2" />
        </g>
        <g transform={`rotate(${wheelSpin}, 122, 188)`}>
          <circle cx="122" cy="188" r="16" fill="#334155" stroke="#0F172A" strokeWidth="3" />
          <circle cx="122" cy="188" r="6" fill="#94A3B8" />
          <line x1="122" y1="174" x2="122" y2="202" stroke="#64748B" strokeWidth="2" />
        </g>

        {/* Left & Right Arms */}
        <g transform={`rotate(${armWave}, 36, 128)`}>
          <rect x="14" y="118" width="24" height="44" rx="12" fill="#7DD3FC" stroke="#0369A1" strokeWidth="3" />
        </g>
        <g transform={`rotate(${-armWave}, 148, 128)`}>
          <rect x="147" y="118" width="24" height="44" rx="12" fill="#7DD3FC" stroke="#0369A1" strokeWidth="3" />
        </g>

        {/* Rounded Body: Cream lower + Sky-blue top dome */}
        <rect x="36" y="28" width="112" height="154" rx="54" fill="#FEFCE8" stroke="#0369A1" strokeWidth="4" />
        <path
          d="M36 96 V82 C36 52 61 28 92 28 C123 28 148 52 148 82 V96 C148 112 36 112 36 96 Z"
          fill="#7DD3FC"
          stroke="#0369A1"
          strokeWidth="4"
        />

        {/* Visor LED Face */}
        <rect x="52" y="48" width="80" height="52" rx="22" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
        {blink ? (
          <>
            <line x1="68" y1="72" x2="82" y2="72" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
            <line x1="102" y1="72" x2="116" y2="72" stroke="#FDE047" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <path d="M68 74 Q75 62 82 74" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <path d="M102 74 Q109 62 116 74" stroke="#FDE047" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          </>
        )}
        <path
          d={mood === 'curious' ? 'M84 87 L100 87' : 'M82 84 Q92 94 102 84'}
          stroke="#FDE047"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Chest Button or Battery Indicator */}
        {mood === 'battery' ? (
          <g transform="translate(66, 122)">
            <rect x="0" y="0" width="52" height="28" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="2.5" />
            <rect x="52" y="8" width="5" height="12" rx="2" fill="#334155" />
            <rect x="5" y="5" width="12" height="18" rx="2" fill="#22C55E" />
            <rect x="20" y="5" width="12" height="18" rx="2" fill="#22C55E" />
            <rect x="35" y="5" width="12" height="18" rx="2" fill="#22C55E" />
          </g>
        ) : (
          <circle cx="92" cy="138" r="14" fill="#FACC15" stroke="#0369A1" strokeWidth="3" />
        )}
      </g>
    </svg>
  );
};

export const GardenBackdrop: React.FC<{ variant?: 'meadow' | 'lab' | 'farm' }> = ({
  variant = 'meadow',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cloudShift = interpolate(frame % (fps * 40), [0, fps * 40], [0, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (variant === 'lab') {
    return (
      <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="labWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F0F9FF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#labWall)" />
        {/* Sunny Lab Window */}
        <rect x="1420" y="70" width="380" height="320" rx="18" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="14" />
        <circle cx="1690" cy="150" r="46" fill="#FDE047" />
        <line x1="1610" y1="70" x2="1610" y2="390" stroke="#FFFFFF" strokeWidth="10" />
        <line x1="1420" y1="230" x2="1800" y2="230" stroke="#FFFFFF" strokeWidth="10" />
        {/* Subtle Sunlight Beam */}
        <polygon points="1420,390 1800,390 1550,900 1080,900" fill="#FEF08A" opacity="0.16" />
        {/* Wooden Science Bench */}
        <rect x="0" y="835" width="1920" height="245" fill="#D97706" opacity="0.14" />
        <rect x="0" y="835" width="1920" height="18" fill="#B45309" opacity="0.22" />
      </svg>
    );
  }

  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="65%" stopColor="#F0FDF4" />
          <stop offset="100%" stopColor="#FEFCE8" />
        </linearGradient>
      </defs>
      <rect width="1920" height="1080" fill="url(#skyGrad)" />

      {/* Warm Sun */}
      <g transform="translate(1740, 140)">
        <circle cx="0" cy="0" r="64" fill="#FEF08A" opacity="0.55" />
        <circle cx="0" cy="0" r="44" fill="#FACC15" />
      </g>

      {/* Soft Drifting Clouds */}
      <g transform={`translate(${120 + cloudShift * 0.4}, 105)`} opacity="0.85">
        <ellipse cx="60" cy="36" rx="58" ry="26" fill="#FFFFFF" />
        <ellipse cx="105" cy="24" rx="44" ry="26" fill="#FFFFFF" />
        <ellipse cx="148" cy="38" rx="48" ry="22" fill="#FFFFFF" />
      </g>
      <g transform={`translate(${940 - cloudShift * 0.3}, 85)`} opacity="0.75">
        <ellipse cx="52" cy="30" rx="50" ry="22" fill="#FFFFFF" />
        <ellipse cx="96" cy="22" rx="42" ry="24" fill="#FFFFFF" />
        <ellipse cx="136" cy="32" rx="40" ry="18" fill="#FFFFFF" />
      </g>

      {/* Rolling Meadow Hills */}
      <path
        d="M0 840 Q480 730 960 820 T1920 790 L1920 1080 L0 1080 Z"
        fill={variant === 'farm' ? '#BEF264' : '#BBF7D0'}
        opacity="0.7"
      />
      <path
        d="M0 905 Q520 835 1100 900 T1920 875 L1920 1080 L0 1080 Z"
        fill="#86EFAC"
        opacity="0.75"
      />
    </svg>
  );
};

export const CelebrationStars: React.FC<{ startFrame?: number }> = ({ startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - startFrame;
  if (local < 0) return null;

  const stars = Array.from({ length: 14 }, (_, i) => {
    const onLeft = i % 2 === 0;
    const x = onLeft
      ? 110 + random(`star-x-${i}`) * 360
      : 1450 + random(`star-x-${i}`) * 360;
    const baseY = 140 + random(`star-y-${i}`) * 460;
    const size = 18 + random(`star-s-${i}`) * 24;
    const delay = Math.floor(random(`star-d-${i}`) * 14);
    const colorPool = ['#FACC15', '#34D399', '#38BDF8', '#FB7185', '#F59E0B'];
    const color = colorPool[i % colorPool.length];

    const pop = spring({
      frame: Math.max(0, local - delay),
      fps,
      config: { damping: 10, stiffness: 120 },
    });
    const floatY = interpolate(local, [0, fps * 3], [0, -38], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const opacity = interpolate(local, [0, 8, fps * 2.5, fps * 3.2], [0, 0.95, 0.85, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <g
        key={i}
        transform={`translate(${x}, ${baseY + floatY}) scale(${pop}) rotate(${(local * 2 + i * 25) % 360})`}
        opacity={opacity}
      >
        <path
          d={`M0 ${-size} L${size * 0.28} ${-size * 0.28} L${size} 0 L${size * 0.28} ${size * 0.28} L0 ${size} L${-size * 0.28} ${size * 0.28} L${-size} 0 L${-size * 0.28} ${-size * 0.28} Z`}
          fill={color}
        />
      </g>
    );
  });

  return (
    <svg
      width="1920"
      height="1080"
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {stars}
    </svg>
  );
};

import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { VisualPreset } from '../../data/questionBank';
import { PipRobot, SaraCharacter } from './Characters';

/* ============================================================================
 * 1. AnimatedPlant — growing stem, phototropism light bend, sunlight food, leaf respiration
 * ============================================================================ */
export const AnimatedPlant: React.FC<{
  mode?: 'grow' | 'sunlight-food' | 'breathe' | 'bend-to-light' | 'bigger';
  revealed?: boolean;
}> = ({ mode = 'grow', revealed = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const growProgress = interpolate(frame, [0, fps * 4], [0.25, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sway = Math.sin((frame / fps) * 2.2) * 4;
  const bendAngle =
    mode === 'bend-to-light'
      ? interpolate(frame, [0, fps * 4], [0, 20], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : sway;

  const scaleFactor =
    mode === 'bigger'
      ? interpolate(frame, [0, fps * 4], [0.45, 1.15], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const dropletY = ((frame * 2.2) % 90);
  const airPulse = Math.sin((frame / fps) * 3.5);

  return (
    <svg width="760" height="440" viewBox="0 0 760 440" fill="none">
      {/* Sky card background */}
      <rect x="10" y="10" width="740" height="420" rx="28" fill="#F0F9FF" stroke="#BAE6FD" strokeWidth="3" />

      {/* Sun in upper-right */}
      {(mode === 'sunlight-food' || mode === 'bend-to-light' || mode === 'grow') && (
        <g transform="translate(640, 86)">
          <circle cx="0" cy="0" r="46" fill="#FEF08A" opacity="0.6" />
          <circle cx="0" cy="0" r="32" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
          {/* Sun rays */}
          {mode === 'sunlight-food' && revealed && (
            <>
              <line x1="-38" y1="26" x2="-195" y2="115" stroke="#F59E0B" strokeWidth="5" strokeDasharray="12 10" />
              <line x1="-22" y1="40" x2="-165" y2="150" stroke="#F59E0B" strokeWidth="5" strokeDasharray="12 10" />
              <text x="-178" y="68" fill="#B45309" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
                Sunlight
              </text>
            </>
          )}
        </g>
      )}

      {/* Terracotta Pot & Brown Soil */}
      <path d="M270 300 L490 300 L465 405 L295 405 Z" fill="#C2410C" stroke="#7C2D12" strokeWidth="4" />
      <rect x="255" y="282" width="250" height="28" rx="10" fill="#EA580C" stroke="#7C2D12" strokeWidth="4" />
      <ellipse cx="380" cy="294" rx="106" ry="12" fill="#78350F" />

      {/* Growing Plant */}
      <g transform={`translate(380, 294) scale(${scaleFactor}) rotate(${bendAngle})`}>
        {/* Stem */}
        <path
          d={`M0 0 Q${mode === 'bend-to-light' ? 28 : 4} ${-90 * growProgress} ${mode === 'bend-to-light' ? 46 : 0} ${-175 * growProgress}`}
          stroke="#15803D"
          strokeWidth="12"
          strokeLinecap="round"
          fill="none"
        />
        {/* Left Leaf */}
        <g transform={`translate(${mode === 'bend-to-light' ? 14 : 0}, ${-95 * growProgress}) scale(${growProgress})`}>
          <path
            d="M0 0 C-58 -36 -95 -14 -82 18 C-68 44 -18 32 0 0 Z"
            fill="#22C55E"
            stroke="#14532D"
            strokeWidth="3.5"
          />
          <path d="M-4 2 Q-42 -2 -68 10" stroke="#14532D" strokeWidth="2.5" fill="none" />
        </g>
        {/* Right Leaf */}
        <g transform={`translate(${mode === 'bend-to-light' ? 30 : 0}, ${-125 * growProgress}) scale(${growProgress})`}>
          <path
            d="M0 0 C58 -36 95 -14 82 18 C68 44 18 32 0 0 Z"
            fill="#4ADE80"
            stroke="#14532D"
            strokeWidth="3.5"
          />
          <path d="M4 2 Q42 -2 68 10" stroke="#14532D" strokeWidth="2.5" fill="none" />
        </g>
        {/* Top Young Bud / Flower */}
        <g transform={`translate(${mode === 'bend-to-light' ? 46 : 0}, ${-175 * growProgress}) scale(${growProgress})`}>
          <circle cx="0" cy="0" r="18" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 24}
              cy={Math.sin((a * Math.PI) / 180) * 24}
              rx="12"
              ry="8"
              transform={`rotate(${a}, ${Math.cos((a * Math.PI) / 180) * 24}, ${Math.sin((a * Math.PI) / 180) * 24})`}
              fill="#FDE047"
              stroke="#CA8A04"
              strokeWidth="2"
            />
          ))}
        </g>
      </g>

      {/* Sunlight -> Food Arrows (Q10 & Q22) */}
      {mode === 'sunlight-food' && revealed && (
        <>
          {/* Water rising up */}
          <g transform={`translate(220, ${340 - dropletY * 0.7})`}>
            <path d="M0 -14 Q12 4 0 14 Q-12 4 0 -14 Z" fill="#0EA5E9" />
          </g>
          <text x="86" y="340" fill="#0369A1" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Water ↑
          </text>
          {/* Air / CO2 entering leaves */}
          <g transform={`translate(${140 + Math.sin(frame / 10) * 12}, 190)`}>
            <circle cx="0" cy="0" r="8" fill="#38BDF8" opacity="0.85" />
            <circle cx="24" cy="-12" r="6" fill="#7DD3FC" opacity="0.85" />
            <circle cx="48" cy="4" r="7" fill="#38BDF8" opacity="0.85" />
          </g>
          <text x="64" y="160" fill="#0284C7" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Air (CO₂) →
          </text>
          {/* Food badge */}
          <rect x="495" y="255" width="225" height="58" rx="14" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="3" />
          <text x="607" y="291" textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Makes own food!
          </text>
        </>
      )}

      {/* Gentle Leaf Breathing / Respiration (Q24) */}
      {mode === 'breathe' && (
        <g>
          <g transform={`translate(${245 + airPulse * 14}, 175)`} opacity="0.85">
            <path d="M0 0 Q18 -10 36 0" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M4 16 Q22 6 40 16" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
          <g transform={`translate(${470 - airPulse * 14}, 165)`} opacity="0.85">
            <path d="M0 0 Q18 -10 36 0" stroke="#10B981" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M4 16 Q22 6 40 16" stroke="#34D399" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
          {revealed && (
            <text x="380" y="64" textAnchor="middle" fill="#047857" fontSize="25" fontWeight="700" fontFamily="Outfit, sans-serif">
              Leaves gently take in &amp; let out air (respiration)
            </text>
          )}
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 2. BeanGermination — underground soil cross-section + above-ground shoot/stem/leaves
 * ============================================================================ */
export const BeanGermination: React.FC<{
  showLabels?: boolean;
  highlightPart?: 'none' | 'root' | 'stem' | 'dry-to-moist' | 'seed-needs';
}> = ({ showLabels = true, highlightPart = 'none' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rootGrow = interpolate(frame, [0, fps * 3.5], [0.1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shootGrow = interpolate(frame, [fps * 1.0, fps * 4.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const moistProgress =
    highlightPart === 'dry-to-moist'
      ? interpolate(frame, [fps * 0.5, fps * 3], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const waterDropY = ((frame * 3.5) % 130);

  return (
    <svg width="780" height="450" viewBox="0 0 780 450" fill="none">
      {/* Above ground sky */}
      <rect x="12" y="12" width="756" height="238" rx="24" fill="#E0F2FE" />
      {/* Underground soil cross-section */}
      <rect
        x="12"
        y="240"
        width="756"
        height="198"
        rx="24"
        fill={moistProgress > 0.45 ? '#78350F' : '#B45309'}
      />
      <rect x="12" y="232" width="756" height="22" fill="#4ADE80" />
      <rect x="12" y="12" width="756" height="426" rx="24" stroke="#CBD5E1" strokeWidth="3" fill="none" />

      {/* Soil pebbles */}
      {[95, 195, 290, 510, 620, 690].map((px, i) => (
        <circle key={i} cx={px} cy={295 + (i % 3) * 42} r={7 + (i % 2) * 3} fill="#451A03" opacity="0.45" />
      ))}

      {/* Watering droplets for dry-to-moist or seed-needs */}
      {(highlightPart === 'dry-to-moist' || highlightPart === 'seed-needs') && (
        <g>
          {[330, 385, 440].map((wx, i) => (
            <path
              key={i}
              d={`M${wx} ${85 + ((waterDropY + i * 35) % 140)} Q${wx + 9} ${101 + ((waterDropY + i * 35) % 140)} ${wx} ${109 + ((waterDropY + i * 35) % 140)} Q${wx - 9} ${101 + ((waterDropY + i * 35) % 140)} ${wx} ${85 + ((waterDropY + i * 35) % 140)} Z`}
              fill="#0284C7"
            />
          ))}
        </g>
      )}

      {/* Roots growing DOWN into soil */}
      <g transform="translate(390, 292)">
        <path
          d={`M0 0 Q-12 ${45 * rootGrow} -4 ${112 * rootGrow}`}
          stroke={highlightPart === 'root' ? '#FEF08A' : '#FDE68A'}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d={`M-4 ${36 * rootGrow} Q-44 ${55 * rootGrow} -76 ${85 * rootGrow}`}
          stroke={highlightPart === 'root' ? '#FEF08A' : '#FDE68A'}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d={`M-2 ${48 * rootGrow} Q42 ${64 * rootGrow} 74 ${96 * rootGrow}`}
          stroke={highlightPart === 'root' ? '#FEF08A' : '#FDE68A'}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d={`M-6 ${74 * rootGrow} Q-32 ${95 * rootGrow} -44 ${118 * rootGrow}`}
          stroke="#FDE68A"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>

      {/* Bean Seed underground */}
      <ellipse cx="390" cy="288" rx="26" ry="18" fill="#D97706" stroke="#78350F" strokeWidth="3.5" />
      <path d="M380 282 Q390 292 400 282" stroke="#FEF3C7" strokeWidth="2.5" fill="none" />

      {/* Shoot & Stem growing UP above soil */}
      {shootGrow > 0.02 && (
        <g transform="translate(390, 276)">
          <path
            d={`M0 0 Q-10 ${-95 * shootGrow} 0 ${-185 * shootGrow}`}
            stroke={highlightPart === 'stem' ? '#16A34A' : '#15803D'}
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Leaves */}
          <g transform={`translate(-2, ${-145 * shootGrow}) scale(${shootGrow})`}>
            <path d="M0 0 C-56 -32 -88 -8 -72 22 C-56 44 -14 26 0 0 Z" fill="#22C55E" stroke="#14532D" strokeWidth="3" />
          </g>
          <g transform={`translate(2, ${-160 * shootGrow}) scale(${shootGrow})`}>
            <path d="M0 0 C56 -32 88 -8 72 22 C56 44 14 26 0 0 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="3" />
          </g>
        </g>
      )}

      {/* Labels — strictly hidden when showLabels === false (e.g., during Q35 thinking!) */}
      {showLabels && (
        <g fontFamily="Outfit, sans-serif" fontWeight="700" fontSize="24">
          {/* Stem label */}
          <line x1="406" y1="186" x2="540" y2="164" stroke="#15803D" strokeWidth="3" />
          <rect x="540" y="140" width="192" height="46" rx="12" fill="#FFFFFF" stroke="#16A34A" strokeWidth="3" />
          <text x="636" y="171" textAnchor="middle" fill="#15803D">
            Stem (up ↑)
          </text>

          {/* Leaves label */}
          <line x1="455" y1="108" x2="540" y2="86" stroke="#15803D" strokeWidth="3" />
          <rect x="540" y="62" width="160" height="46" rx="12" fill="#FFFFFF" stroke="#16A34A" strokeWidth="3" />
          <text x="620" y="93" textAnchor="middle" fill="#15803D">
            Leaves
          </text>

          {/* Root label */}
          <line x1="448" y1="352" x2="540" y2="352" stroke="#FEF08A" strokeWidth="3" />
          <rect x="540" y="328" width="196" height="46" rx="12" fill="#FEFCE8" stroke="#CA8A04" strokeWidth="3" />
          <text x="638" y="359" textAnchor="middle" fill="#854D0E">
            Roots (down ↓)
          </text>

          {/* Soil label */}
          <rect x="44" y="328" width="150" height="46" rx="12" fill="#FEF3C7" stroke="#92400E" strokeWidth="3" />
          <text x="119" y="359" textAnchor="middle" fill="#78350F">
            Soil
          </text>
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 3. BeanJarExperiment — Glass jar + white cotton wool vs soil jar + 3-way closeup + labelled review
 * ============================================================================ */
export const BeanJarExperiment: React.FC<{
  mode?: 'dual-overview' | 'splitting' | 'closeup-compare' | 'labelled-review' | 'jar-only';
  showLabels?: boolean;
  fullGrown?: boolean;
}> = ({ mode = 'dual-overview', showLabels = false, fullGrown = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const sprout = fullGrown
    ? 1
    : interpolate(frame, [0, fps * 3.5], [0.15, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  if (mode === 'closeup-compare') {
    return (
      <svg width="820" height="430" viewBox="0 0 820 430" fill="none">
        <rect x="6" y="6" width="808" height="418" rx="26" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />

        {/* 1. Fluffy White Cotton Wool */}
        <g transform="translate(36, 40)">
          <rect x="0" y="0" width="232" height="350" rx="20" fill="#F0F9FF" stroke="#38BDF8" strokeWidth="3" />
          <circle cx="88" cy="145" r="42" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="136" cy="140" r="46" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="116" cy="176" r="44" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="80" cy="178" r="34" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
          {/* Tiny water moisture droplets */}
          <circle cx="110" cy="135" r="5" fill="#38BDF8" />
          <circle cx="145" cy="168" r="4" fill="#38BDF8" />
          <text x="116" y="274" textAnchor="middle" fill="#0369A1" fontSize="26" fontWeight="800" fontFamily="Outfit, sans-serif">
            Cotton Wool
          </text>
          <text x="116" y="308" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            Soft white material
          </text>
          <text x="116" y="332" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            Holds water in jar
          </text>
        </g>

        {/* 2. Brown Soil */}
        <g transform="translate(294, 40)">
          <rect x="0" y="0" width="232" height="350" rx="20" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
          <path d="M36 196 Q116 112 196 196 Z" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <circle cx="92" cy="172" r="8" fill="#451A03" />
          <circle cx="132" cy="164" r="10" fill="#92400E" />
          <circle cx="152" cy="184" r="7" fill="#451A03" />
          <text x="116" y="274" textAnchor="middle" fill="#92400E" fontSize="26" fontWeight="800" fontFamily="Outfit, sans-serif">
            Soil
          </text>
          <text x="116" y="308" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            Brown earthy material
          </text>
          <text x="116" y="332" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            Surrounds pot roots
          </text>
        </g>

        {/* 3. Developing Plant Root */}
        <g transform="translate(552, 40)">
          <rect x="0" y="0" width="232" height="350" rx="20" fill="#ECFDF5" stroke="#10B981" strokeWidth="3" />
          <ellipse cx="116" cy="108" rx="30" ry="20" fill="#D97706" stroke="#78350F" strokeWidth="3" />
          <path
            d={`M116 126 Q106 ${160 + 25 * sprout} 118 ${185 + 32 * sprout}`}
            stroke="#15803D"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={`M114 156 Q84 176 74 ${188 + 18 * sprout}`}
            stroke="#16A34A"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d={`M116 164 Q146 184 156 ${194 + 18 * sprout}`}
            stroke="#16A34A"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <text x="116" y="274" textAnchor="middle" fill="#047857" fontSize="26" fontWeight="800" fontFamily="Outfit, sans-serif">
            Plant Root
          </text>
          <text x="116" y="308" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            Part of the living
          </text>
          <text x="116" y="332" textAnchor="middle" fill="#475569" fontSize="19" fontFamily="Plus Jakarta Sans, sans-serif">
            growing bean plant!
          </text>
        </g>
      </svg>
    );
  }

  const labelStep = Math.floor(frame / (fps * 1.4));
  const revealAll = showLabels && mode !== 'labelled-review';

  return (
    <svg width="820" height="450" viewBox="0 0 820 450" fill="none">
      <rect x="8" y="8" width="804" height="434" rx="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />

      {/* Glass Jar Experiment (Left or Centered) */}
      <g transform={mode === 'dual-overview' ? 'translate(88, 30)' : 'translate(225, 30)'}>
        {/* Jar rim & transparent glass body */}
        <rect x="66" y="96" width="188" height="24" rx="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="4" />
        <rect x="46" y="120" width="228" height="252" rx="34" fill="#E0F2FE" fillOpacity="0.48" stroke="#0284C7" strokeWidth="5" />

        {/* Soft White Cotton Wool filling jar */}
        <g>
          <circle cx="102" cy="306" r="46" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="160" cy="312" r="50" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="218" cy="306" r="46" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="122" cy="264" r="42" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          <circle cx="192" cy="266" r="44" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          {/* Water droplets showing dampness */}
          <circle cx="96" cy="285" r="5" fill="#38BDF8" />
          <circle cx="222" cy="292" r="5" fill="#38BDF8" />
          <circle cx="164" cy="336" r="5" fill="#38BDF8" />
        </g>

        {/* Growing Root downward through cotton wool */}
        <path
          d={`M160 250 Q152 ${286 + 30 * sprout} 160 ${296 + 52 * sprout}`}
          stroke="#A16207"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d={`M158 282 Q130 296 116 ${304 + 25 * sprout}`}
          stroke="#A16207"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d={`M160 290 Q190 304 202 ${312 + 25 * sprout}`}
          stroke="#A16207"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Bean Seed */}
        <ellipse cx="160" cy="240" rx="24" ry="16" fill="#D97706" stroke="#78350F" strokeWidth="3.5" />
        {mode === 'splitting' && (
          <path d="M150 234 L162 246 L172 232" stroke="#FEF3C7" strokeWidth="3" fill="none" />
        )}

        {/* Growing Shoot, Stem, and Green Leaves */}
        <path
          d={`M160 226 Q156 ${155 - 40 * sprout} 160 ${125 - 65 * sprout}`}
          stroke="#15803D"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <g transform={`translate(158, ${118 - 50 * sprout}) scale(${sprout})`}>
          <path d="M0 0 C-50 -28 -78 -8 -66 20 C-54 38 -14 22 0 0 Z" fill="#22C55E" stroke="#14532D" strokeWidth="3" />
          <path d="M4 -8 C52 -36 80 -14 68 14 C56 32 16 18 4 -8 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="3" />
        </g>

        {/* Glass shine reflection */}
        <path d="M72 145 L72 340" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.7" />

        {mode === 'dual-overview' && (
          <text x="160" y="404" textAnchor="middle" fill="#0369A1" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Jar + Damp Cotton Wool
          </text>
        )}
      </g>

      {/* Second Experiment: Bean in Soil Pot (Dual overview) */}
      {mode === 'dual-overview' && (
        <g transform="translate(465, 30)">
          <path d="M55 186 L265 186 L240 370 L80 370 Z" fill="#B45309" stroke="#78350F" strokeWidth="4" />
          <rect x="44" y="168" width="232" height="24" rx="8" fill="#D97706" stroke="#78350F" strokeWidth="4" />
          {/* Soil cross-section window */}
          <rect x="86" y="206" width="148" height="145" rx="14" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          <path
            d={`M160 236 Q152 280 160 ${290 + 44 * sprout}`}
            stroke="#FDE68A"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M158 272 Q128 292 118 315" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          <path d="M162 276 Q192 296 202 318" stroke="#FDE68A" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="160" cy="232" rx="22" ry="14" fill="#F59E0B" stroke="#451A03" strokeWidth="3" />
          <path
            d={`M160 218 L160 ${125 - 55 * sprout}`}
            stroke="#15803D"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <g transform={`translate(158, ${120 - 45 * sprout}) scale(${sprout})`}>
            <path d="M0 0 C-48 -28 -74 -6 -62 20 C-50 36 -12 20 0 0 Z" fill="#22C55E" stroke="#14532D" strokeWidth="3" />
            <path d="M4 -8 C50 -34 76 -12 64 14 C52 32 14 16 4 -8 Z" fill="#4ADE80" stroke="#14532D" strokeWidth="3" />
          </g>
          <text x="160" y="404" textAnchor="middle" fill="#92400E" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Pot + Brown Soil
          </text>
        </g>
      )}

      {/* Labelled Diagram Reveal (one by one in Chapter 6 closing!) */}
      {(mode === 'labelled-review' || revealAll) && (
        <g fontFamily="Outfit, sans-serif" fontWeight="700" fontSize="22">
          {(revealAll || labelStep >= 0) && (
            <g>
              <line x1="270" y1="185" x2="178" y2="185" stroke="#0284C7" strokeWidth="3" />
              <rect x="24" y="160" width="154" height="48" rx="12" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3" />
              <text x="101" y="191" textAnchor="middle" fill="#0369A1">Glass Jar</text>
            </g>
          )}
          {(revealAll || labelStep >= 1) && (
            <g>
              <line x1="292" y1="322" x2="195" y2="322" stroke="#0284C7" strokeWidth="3" />
              <rect x="24" y="298" width="172" height="48" rx="12" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />
              <text x="110" y="329" textAnchor="middle" fill="#334155">Cotton Wool</text>
            </g>
          )}
          {(revealAll || labelStep >= 2) && (
            <g>
              <line x1="408" y1="268" x2="575" y2="268" stroke="#D97706" strokeWidth="3" />
              <rect x="575" y="244" width="195" height="48" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
              <text x="672" y="275" textAnchor="middle" fill="#92400E">Bean Seed</text>
            </g>
          )}
          {(revealAll || labelStep >= 3) && (
            <g>
              <line x1="416" y1="348" x2="575" y2="348" stroke="#B45309" strokeWidth="3" />
              <rect x="575" y="324" width="195" height="48" rx="12" fill="#FEFCE8" stroke="#CA8A04" strokeWidth="3" />
              <text x="672" y="355" textAnchor="middle" fill="#854D0E">Growing Root</text>
            </g>
          )}
          {(revealAll || labelStep >= 4) && (
            <g>
              <line x1="392" y1="168" x2="575" y2="168" stroke="#15803D" strokeWidth="3" />
              <rect x="575" y="144" width="205" height="48" rx="12" fill="#ECFDF5" stroke="#16A34A" strokeWidth="3" />
              <text x="677" y="175" textAnchor="middle" fill="#15803D">Shoot &amp; Stem</text>
            </g>
          )}
          {(revealAll || labelStep >= 5) && (
            <g>
              <line x1="448" y1="95" x2="575" y2="95" stroke="#15803D" strokeWidth="3" />
              <rect x="575" y="70" width="195" height="48" rx="12" fill="#DCFCE7" stroke="#16A34A" strokeWidth="3" />
              <text x="672" y="101" textAnchor="middle" fill="#166534">Green Leaves</text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

/* ============================================================================
 * 4. ButterflyLifeCycle — Accurate 4-stage metamorphosis: Egg -> Caterpillar -> Chrysalis -> Butterfly
 * ============================================================================ */
export const ButterflyLifeCycle: React.FC<{ highlightCaterpillar?: boolean }> = ({
  highlightCaterpillar = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wingFlap = Math.abs(Math.sin((frame / fps) * 8)) * 0.4 + 0.6;
  const crawl = Math.sin((frame / fps) * 4) * 4;

  return (
    <svg width="820" height="420" viewBox="0 0 820 420" fill="none">
      <rect x="8" y="8" width="804" height="404" rx="26" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="3" />

      {/* Stage 1: Egg */}
      <g transform="translate(36, 95)">
        <rect x="0" y="0" width="166" height="230" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <path d="M30 120 Q83 68 136 120 Q83 158 30 120 Z" fill="#4ADE80" stroke="#15803D" strokeWidth="3" />
        <ellipse cx="83" cy="108" rx="14" ry="18" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="3" />
        <text x="83" y="42" textAnchor="middle" fill="#64748B" fontSize="18" fontWeight="700" fontFamily="Outfit, sans-serif">
          Stage 1
        </text>
        <text x="83" y="198" textAnchor="middle" fill="#1E293B" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Egg
        </text>
      </g>

      {/* Arrow 1->2 */}
      <path d="M208 210 L232 210" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
      <polygon points="236,210 224,202 224,218" fill="#D97706" />

      {/* Stage 2: Caterpillar */}
      <g transform="translate(238, 95)">
        <rect
          x="0"
          y="0"
          width="166"
          height="230"
          rx="20"
          fill={highlightCaterpillar ? '#ECFDF5' : '#FFFFFF'}
          stroke={highlightCaterpillar ? '#059669' : '#CBD5E1'}
          strokeWidth={highlightCaterpillar ? 5 : 3}
        />
        <g transform={`translate(0, ${crawl * 0.4})`}>
          <circle cx="44" cy="122" r="14" fill="#84CC16" stroke="#365314" strokeWidth="2.5" />
          <circle cx="66" cy="116" r="15" fill="#A3E635" stroke="#365314" strokeWidth="2.5" />
          <circle cx="90" cy="122" r="15" fill="#84CC16" stroke="#365314" strokeWidth="2.5" />
          <circle cx="114" cy="114" r="16" fill="#65A30D" stroke="#365314" strokeWidth="2.5" />
          <circle cx="120" cy="110" r="3" fill="#1E293B" />
          <line x1="120" y1="98" x2="128" y2="86" stroke="#365314" strokeWidth="2.5" />
          <line x1="114" y1="98" x2="112" y2="85" stroke="#365314" strokeWidth="2.5" />
        </g>
        <text x="83" y="42" textAnchor="middle" fill="#059669" fontSize="18" fontWeight="700" fontFamily="Outfit, sans-serif">
          Stage 2
        </text>
        <text x="83" y="198" textAnchor="middle" fill="#1E293B" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Caterpillar
        </text>
      </g>

      {/* Arrow 2->3 */}
      <path d="M410 210 L434 210" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
      <polygon points="438,210 426,202 426,218" fill="#D97706" />

      {/* Stage 3: Chrysalis */}
      <g transform="translate(440, 95)">
        <rect x="0" y="0" width="166" height="230" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
        <line x1="28" y1="84" x2="138" y2="84" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        <path
          d="M83 84 C104 94 106 138 83 154 C60 138 62 94 83 84 Z"
          fill="#34D399"
          stroke="#065F46"
          strokeWidth="3"
        />
        <text x="83" y="42" textAnchor="middle" fill="#64748B" fontSize="18" fontWeight="700" fontFamily="Outfit, sans-serif">
          Stage 3
        </text>
        <text x="83" y="198" textAnchor="middle" fill="#1E293B" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Chrysalis
        </text>
      </g>

      {/* Arrow 3->4 */}
      <path d="M612 210 L636 210" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
      <polygon points="640,210 628,202 628,218" fill="#D97706" />

      {/* Stage 4: Butterfly */}
      <g transform="translate(642, 95)">
        <rect x="0" y="0" width="150" height="230" rx="20" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="3" />
        <g transform="translate(75, 118)">
          <g transform={`scale(${wingFlap}, 1)`}>
            <ellipse cx="-26" cy="-14" rx="28" ry="20" fill="#FB923C" stroke="#7C2D12" strokeWidth="3" />
            <ellipse cx="26" cy="-14" rx="28" ry="20" fill="#FB923C" stroke="#7C2D12" strokeWidth="3" />
            <ellipse cx="-20" cy="14" rx="20" ry="15" fill="#FDBA74" stroke="#7C2D12" strokeWidth="3" />
            <ellipse cx="20" cy="14" rx="20" ry="15" fill="#FDBA74" stroke="#7C2D12" strokeWidth="3" />
          </g>
          <rect x="-5" y="-22" width="10" height="44" rx="5" fill="#1E293B" />
          <path d="M-3 -22 Q-12 -34 -18 -30" stroke="#1E293B" strokeWidth="2.5" fill="none" />
          <path d="M3 -22 Q12 -34 18 -30" stroke="#1E293B" strokeWidth="2.5" fill="none" />
        </g>
        <text x="75" y="42" textAnchor="middle" fill="#D97706" fontSize="18" fontWeight="700" fontFamily="Outfit, sans-serif">
          Stage 4
        </text>
        <text x="75" y="198" textAnchor="middle" fill="#1E293B" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Butterfly
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
 * 5. AnimalGrowth — Ducklings->Duck, Kitten->Cat & Chick->Chicken, Honeybee flying, Sheep
 * ============================================================================ */
export const SheepIllustration: React.FC<{ x?: number; y?: number; scale?: number; breathing?: boolean }> = ({
  x = 0,
  y = 0,
  scale = 1,
  breathing = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breath = breathing ? 1 + Math.sin((frame / fps) * 3.2) * 0.035 : 1;
  const munch = breathing ? Math.sin((frame / fps) * 5) * 3 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Legs */}
      <rect x="46" y="112" width="12" height="36" rx="5" fill="#475569" />
      <rect x="70" y="112" width="12" height="36" rx="5" fill="#475569" />
      <rect x="118" y="112" width="12" height="36" rx="5" fill="#475569" />
      <rect x="140" y="112" width="12" height="36" rx="5" fill="#475569" />

      {/* Fluffy Wool Body */}
      <g transform={`translate(98, 86) scale(${breath}) translate(-98, -86)`}>
        <circle cx="62" cy="84" r="30" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="3" />
        <circle cx="96" cy="70" r="34" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="3" />
        <circle cx="132" cy="82" r="30" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="3" />
        <circle cx="96" cy="96" r="32" fill="#FFFBEB" />
      </g>

      {/* Head munching */}
      <g transform={`translate(0, ${munch})`}>
        <ellipse cx="38" cy="76" rx="22" ry="18" fill="#475569" stroke="#1E293B" strokeWidth="3" />
        <ellipse cx="20" cy="70" rx="10" ry="5" fill="#475569" transform="rotate(-25, 20, 70)" />
        <circle cx="32" cy="72" r="3.5" fill="#FFFFFF" />
        <circle cx="32" cy="72" r="1.8" fill="#0F172A" />
      </g>
    </g>
  );
};

export const AnimalGrowth: React.FC<{
  mode: 'ducklings' | 'kitten-chick' | 'honeybee' | 'farm-overview';
}> = ({ mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beeX = interpolate(frame % (fps * 4), [0, fps * 2, fps * 4], [150, 620, 150], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const beeY = 175 + Math.sin((frame / fps) * 6) * 28;
  const bob = Math.sin((frame / fps) * 3) * 5;

  if (mode === 'honeybee') {
    return (
      <svg width="780" height="420" viewBox="0 0 780 420" fill="none">
        <rect x="8" y="8" width="764" height="404" rx="26" fill="#F0F9FF" stroke="#BAE6FD" strokeWidth="3" />
        {/* Two Flowers */}
        {[155, 625].map((fx, idx) => (
          <g key={idx} transform={`translate(${fx}, 275)`}>
            <line x1="0" y1="20" x2="0" y2="115" stroke="#16A34A" strokeWidth="10" strokeLinecap="round" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <ellipse
                key={a}
                cx={Math.cos((a * Math.PI) / 180) * 32}
                cy={Math.sin((a * Math.PI) / 180) * 32}
                rx="16"
                ry="10"
                transform={`rotate(${a}, ${Math.cos((a * Math.PI) / 180) * 32}, ${Math.sin((a * Math.PI) / 180) * 32})`}
                fill="#FACC15"
                stroke="#CA8A04"
                strokeWidth="2"
              />
            ))}
            <circle cx="0" cy="0" r="20" fill="#78350F" />
          </g>
        ))}

        {/* Flight dotted trail */}
        <path d="M165 220 Q390 95 615 220" stroke="#94A3B8" strokeWidth="4" strokeDasharray="10 10" fill="none" />

        {/* Flying Honeybee */}
        <g transform={`translate(${beeX}, ${beeY})`}>
          <ellipse cx="-8" cy="-22" rx="18" ry="11" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" opacity="0.9" />
          <ellipse cx="10" cy="-22" rx="18" ry="11" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2.5" opacity="0.9" />
          <ellipse cx="0" cy="0" rx="30" ry="20" fill="#FACC15" stroke="#1E293B" strokeWidth="3.5" />
          <line x1="-8" y1="-19" x2="-8" y2="19" stroke="#1E293B" strokeWidth="6" />
          <line x1="8" y1="-19" x2="8" y2="19" stroke="#1E293B" strokeWidth="6" />
          <circle cx="18" cy="-4" r="3.5" fill="#1E293B" />
        </g>
      </svg>
    );
  }

  if (mode === 'ducklings') {
    return (
      <svg width="780" height="420" viewBox="0 0 780 420" fill="none">
        <rect x="8" y="8" width="764" height="404" rx="26" fill="#E0F2FE" stroke="#7DD3FC" strokeWidth="3" />
        <rect x="8" y="290" width="764" height="122" rx="24" fill="#38BDF8" opacity="0.5" />

        {/* Baby Ducklings */}
        {[125, 225].map((dx, i) => (
          <g key={i} transform={`translate(${dx}, ${238 + bob * (i === 0 ? 1 : -1)})`}>
            <ellipse cx="0" cy="24" rx="30" ry="22" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
            <circle cx="18" cy="0" r="18" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
            <polygon points="34,-2 48,4 34,9" fill="#F97316" />
            <circle cx="22" cy="-4" r="3" fill="#1E293B" />
          </g>
        ))}
        <text x="175" y="364" textAnchor="middle" fill="#0369A1" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Baby Ducklings
        </text>

        {/* Growth Arrow */}
        <path d="M315 245 L445 245" stroke="#0284C7" strokeWidth="8" strokeLinecap="round" />
        <polygon points="462,245 436,230 436,260" fill="#0284C7" />
        <text x="385" y="218" textAnchor="middle" fill="#0369A1" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
          Grow!
        </text>

        {/* Adult Duck */}
        <g transform={`translate(585, ${185 - bob * 0.6})`}>
          <ellipse cx="0" cy="64" rx="68" ry="42" fill="#FFFFFF" stroke="#64748B" strokeWidth="4" />
          <path d="M-24 62 Q8 42 36 66 Q4 84 -24 62 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="2.5" />
          <path d="M40 38 Q56 12 46 -8" stroke="#15803D" strokeWidth="22" strokeLinecap="round" />
          <circle cx="48" cy="-16" r="26" fill="#15803D" stroke="#064E3B" strokeWidth="3.5" />
          <polygon points="72,-18 104,-10 72,-2" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
          <circle cx="56" cy="-22" r="4" fill="#FFFFFF" />
          <circle cx="57" cy="-22" r="2" fill="#0F172A" />
        </g>
        <text x="585" y="364" textAnchor="middle" fill="#0369A1" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
          Adult Duck
        </text>
      </svg>
    );
  }

  return (
    <svg width="780" height="420" viewBox="0 0 780 420" fill="none">
      <rect x="8" y="8" width="764" height="404" rx="26" fill="#FFFBEB" stroke="#FDE68A" strokeWidth="3" />

      {/* Top Row: Kitten -> Cat */}
      <g transform="translate(50, 42)">
        <rect x="0" y="0" width="680" height="156" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
        {/* Kitten */}
        <g transform={`translate(110, ${78 + bob * 0.5})`}>
          <circle cx="0" cy="14" r="26" fill="#FDBA74" stroke="#9A3412" strokeWidth="3" />
          <polygon points="-22,-6 -12,-28 -2,-10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          <polygon points="22,-6 12,-28 2,-10" fill="#FDBA74" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="-8" cy="10" r="3" fill="#1E293B" />
          <circle cx="8" cy="10" r="3" fill="#1E293B" />
          <text x="0" y="62" textAnchor="middle" fill="#475569" fontSize="20" fontWeight="700" fontFamily="Outfit, sans-serif">Kitten</text>
        </g>
        <path d="M250 84 L410 84" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
        <polygon points="424,84 402,72 402,96" fill="#F59E0B" />
        <text x="332" y="64" textAnchor="middle" fill="#B45309" fontSize="20" fontWeight="700" fontFamily="Outfit, sans-serif">Grows into</text>
        {/* Adult Cat */}
        <g transform="translate(540, 72)">
          <ellipse cx="0" cy="24" rx="46" ry="32" fill="#FB923C" stroke="#9A3412" strokeWidth="3.5" />
          <circle cx="34" cy="-8" r="24" fill="#FB923C" stroke="#9A3412" strokeWidth="3.5" />
          <polygon points="16,-24 22,-44 34,-28" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
          <polygon points="52,-24 46,-44 34,-28" fill="#FB923C" stroke="#9A3412" strokeWidth="2.5" />
          <circle cx="28" cy="-10" r="3.5" fill="#1E293B" />
          <circle cx="42" cy="-10" r="3.5" fill="#1E293B" />
          <text x="10" y="74" textAnchor="middle" fill="#1E293B" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">Adult Cat</text>
        </g>
      </g>

      {/* Bottom Row: Chick -> Chicken */}
      <g transform="translate(50, 222)">
        <rect x="0" y="0" width="680" height="156" rx="20" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2.5" />
        {/* Chick */}
        <g transform={`translate(110, ${76 - bob * 0.5})`}>
          <circle cx="0" cy="12" r="24" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
          <polygon points="22,8 34,14 22,19" fill="#F97316" />
          <circle cx="8" cy="6" r="3" fill="#1E293B" />
          <text x="0" y="62" textAnchor="middle" fill="#475569" fontSize="20" fontWeight="700" fontFamily="Outfit, sans-serif">Chick</text>
        </g>
        <path d="M250 84 L410 84" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
        <polygon points="424,84 402,72 402,96" fill="#F59E0B" />
        <text x="332" y="64" textAnchor="middle" fill="#B45309" fontSize="20" fontWeight="700" fontFamily="Outfit, sans-serif">Grows into</text>
        {/* Adult Chicken */}
        <g transform="translate(540, 74)">
          <ellipse cx="0" cy="22" rx="46" ry="34" fill="#FEF3C7" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="34" cy="-10" r="22" fill="#FEF3C7" stroke="#B45309" strokeWidth="3.5" />
          <path d="M24 -30 Q34 -46 44 -30" fill="#EF4444" />
          <polygon points="54,-12 72,-6 54,0" fill="#F59E0B" />
          <circle cx="40" cy="-14" r="3.5" fill="#1E293B" />
          <text x="10" y="74" textAnchor="middle" fill="#1E293B" fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">Adult Chicken</text>
        </g>
      </g>
    </svg>
  );
};

/* ============================================================================
 * 6. RobotComparison — Pip moving with battery vs living breathing sheep
 * ============================================================================ */
export const RobotComparison: React.FC<{ revealed?: boolean }> = ({ revealed = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const walkX = Math.sin((frame / fps) * 2.2) * 18;
  const breathPulse = 0.65 + Math.sin((frame / fps) * 3.2) * 0.35;

  return (
    <div
      style={{
        width: 820,
        height: 430,
        display: 'flex',
        gap: 24,
        alignItems: 'stretch',
      }}
    >
      {/* Left: Robot */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#F0F9FF',
          border: '3px solid #7DD3FC',
          borderRadius: 24,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#0369A1' }}>
          Pip the Robot
        </div>
        <div style={{ transform: `translateX(${walkX}px)` }}>
          <PipRobot scale={0.95} mood="battery" />
        </div>
        <div
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 20,
            fontWeight: 700,
            color: revealed ? '#B91C1C' : '#334155',
            textAlign: 'center',
          }}
        >
          {revealed ? 'Moves with batteries · Does NOT breathe or grow' : 'Can move arms & roll on wheels'}
        </div>
      </div>

      {/* Right: Living Animal */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#ECFDF5',
          border: '3px solid #6EE7B7',
          borderRadius: 24,
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#047857' }}>
          Living Sheep
        </div>
        <svg width="260" height="200" viewBox="0 0 240 180">
          <SheepIllustration x={25} y={14} scale={1.1} breathing />
          {/* Gentle breath indicator */}
          <g opacity={breathPulse} transform="translate(8, 62)">
            <path d="M22 10 Q10 4 0 12" stroke="#0EA5E9" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M22 24 Q10 18 0 26" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
        </svg>
        <div
          style={{
            fontFamily: 'Plus Jakarta Sans, sans-serif',
            fontSize: 20,
            fontWeight: 700,
            color: revealed ? '#047857' : '#334155',
            textAlign: 'center',
          }}
        >
          {revealed ? 'Breathes air · Eats grass · Grows bigger' : 'Living animal in the meadow'}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7. LivingThingComparison — Versatile illustrated scenes for Q1–Q5, Q16–Q20, Q32–Q34, Ch1/Ch4/Ch5
 * ============================================================================ */
export const LivingThingComparison: React.FC<{
  preset: VisualPreset;
  revealed?: boolean;
}> = ({ preset, revealed = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flicker = 1 + Math.sin((frame / fps) * 14) * 0.12;
  const pinwheelAngle = revealed ? (frame * 9) % 360 : (frame * 1.2) % 360;
  const bloom = interpolate(frame, [0, fps * 4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Chapter 5: Two-zone Needs vs Actions comparison
  if (preset === 'plants_need_vs_do' || preset === 'q23_plant_actions_extra') {
    return (
      <div style={{ width: 840, height: 430, display: 'flex', gap: 22 }}>
        <div
          style={{
            flex: 1,
            backgroundColor: '#F0F9FF',
            border: '3px solid #38BDF8',
            borderRadius: 24,
            padding: '24px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 28, fontWeight: 800, color: '#0369A1', marginBottom: 14 }}>
              Plants NEED
            </div>
            <div style={{ fontSize: 19, color: '#475569', marginBottom: 18 }}>
              Things from around the plant (not actions):
            </div>
            {['Water', 'Air', 'Light (to make food)', 'Suitable warmth & space'].map((item, i) => (
              <div
                key={i}
                style={{
                  padding: '10px 16px',
                  marginBottom: 10,
                  borderRadius: 12,
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #BAE6FD',
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                {item}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            flex: 1,
            backgroundColor: '#ECFDF5',
            border: '3px solid #10B981',
            borderRadius: 24,
            padding: '24px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 28, fontWeight: 800, color: '#047857', marginBottom: 14 }}>
              Living Plants CAN DO
            </div>
            <div style={{ fontSize: 19, color: '#475569', marginBottom: 18 }}>
              Life actions living plants perform:
            </div>
            {['Grow taller & bigger', 'Breathe (respire)', 'Make their own food', 'Reproduce & bend toward light'].map(
              (item, i) => (
                <div
                  key={i}
                  style={{
                    padding: '10px 16px',
                    marginBottom: 10,
                    borderRadius: 12,
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #A7F3D0',
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#065F46',
                  }}
                >
                  {item}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  // Q34: Flower bud gradually opening time-lapse
  if (preset === 'q34_flower_bud_bloom' || preset === 'flowers_and_parts') {
    const petalSpread = interpolate(bloom, [0, 1], [14, 52], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (
      <svg width="780" height="420" viewBox="0 0 780 420" fill="none">
        <rect x="8" y="8" width="764" height="404" rx="26" fill="#FFF1F2" stroke="#FDA4AF" strokeWidth="3" />
        {/* Stage A: Closed Flower Bud */}
        <g transform="translate(195, 230)">
          <line x1="0" y1="20" x2="0" y2="128" stroke="#15803D" strokeWidth="10" strokeLinecap="round" />
          <path d="M0 10 C-26 -24 -20 -64 0 -78 C20 -64 26 -24 0 10 Z" fill="#FB7185" stroke="#BE123C" strokeWidth="3.5" />
          <path d="M-24 6 Q0 28 24 6 Q8 -24 0 -18 Q-8 -24 -24 6 Z" fill="#22C55E" stroke="#14532D" strokeWidth="3" />
          <text x="0" y="162" textAnchor="middle" fill="#9F1239" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
            {revealed ? '1. Flower Bud' : 'Before'}
          </text>
        </g>

        <path d="M315 215 L445 215" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
        <polygon points="462,215 436,200 436,230" fill="#E11D48" />

        {/* Stage B: Time-lapse Opening Flower */}
        <g transform="translate(585, 220)">
          <line x1="0" y1="24" x2="0" y2="138" stroke="#15803D" strokeWidth="10" strokeLinecap="round" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * petalSpread}
              cy={Math.sin((a * Math.PI) / 180) * petalSpread - 20}
              rx={28}
              ry={18}
              transform={`rotate(${a}, ${Math.cos((a * Math.PI) / 180) * petalSpread}, ${Math.sin((a * Math.PI) / 180) * petalSpread - 20})`}
              fill="#FB7185"
              stroke="#BE123C"
              strokeWidth="3"
            />
          ))}
          <circle cx="0" cy="-20" r="26" fill="#FACC15" stroke="#CA8A04" strokeWidth="3.5" />
          <text x="0" y="172" textAnchor="middle" fill="#9F1239" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
            2. Open Flower
          </text>
        </g>
      </svg>
    );
  }

  // Q17: Girl blowing air onto pinwheel
  if (preset === 'q17_pinwheel_blow') {
    return (
      <svg width="780" height="420" viewBox="0 0 780 420" fill="none">
        <rect x="8" y="8" width="764" height="404" rx="26" fill="#F0F9FF" stroke="#BAE6FD" strokeWidth="3" />
        <g transform="translate(75, 95)">
          <SaraCharacter scale={1.0} mood="blowing" holdingMagnifier={false} />
        </g>
        {/* Air puff lines */}
        <g opacity={revealed ? 0.95 : 0.45}>
          <path d="M295 205 Q365 188 430 205" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M310 226 Q380 214 442 226" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        {/* Pinwheel Toy */}
        <g transform="translate(565, 210)">
          <line x1="0" y1="0" x2="0" y2="165" stroke="#78350F" strokeWidth="10" strokeLinecap="round" />
          <g transform={`rotate(${pinwheelAngle})`}>
            {[
              { rot: 0, fill: '#EF4444' },
              { rot: 90, fill: '#FACC15' },
              { rot: 180, fill: '#3B82F6' },
              { rot: 270, fill: '#22C55E' },
            ].map((blade) => (
              <path
                key={blade.rot}
                d="M0 0 L68 -18 L48 -68 Z"
                fill={blade.fill}
                stroke="#1E293B"
                strokeWidth="3"
                transform={`rotate(${blade.rot})`}
              />
            ))}
            <circle cx="0" cy="0" r="10" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3" />
          </g>
        </g>
        {revealed && (
          <text x="565" y="64" textAnchor="middle" fill="#0369A1" fontSize="24" fontWeight="800" fontFamily="Outfit, sans-serif">
            Pushed by air → Moves! (Still non-living)
          </text>
        )}
      </svg>
    );
  }

  // Q18: Girl eating apple & breathing
  if (preset === 'q18_girl_living_actions') {
    return (
      <div
        style={{
          width: 780,
          height: 420,
          backgroundColor: '#ECFDF5',
          border: '3px solid #6EE7B7',
          borderRadius: 26,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-around',
          padding: 28,
        }}
      >
        <SaraCharacter scale={1.15} mood={revealed ? 'eating' : 'happy'} holdingMagnifier={false} />
        <div style={{ maxWidth: 390 }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 30, fontWeight: 800, color: '#065F46', marginBottom: 16 }}>
            Sara is a Living Thing
          </div>
          {revealed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {['Eat healthy food (apple)', 'Breathe fresh air', 'Grow taller every year'].map((act, i) => (
                <div
                  key={i}
                  style={{
                    backgroundColor: '#FFFFFF',
                    border: '2px solid #34D399',
                    borderRadius: 14,
                    padding: '12px 18px',
                    fontSize: 23,
                    fontWeight: 700,
                    color: '#0F172A',
                  }}
                >
                  {act}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ fontSize: 22, color: '#475569', lineHeight: 1.5 }}>
              Think of something a living person does every day!
            </div>
          )}
        </div>
      </div>
    );
  }

  // Q9: Dark Cupboard vs Sunny Window vs Closed Box
  if (preset === 'q9_sunny_window') {
    return (
      <svg width="820" height="410" viewBox="0 0 820 410" fill="none">
        <rect x="8" y="8" width="804" height="394" rx="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
        {/* A. Dark Cupboard */}
        <g transform="translate(36, 48)">
          <rect x="0" y="0" width="225" height="295" rx="18" fill="#334155" stroke="#1E293B" strokeWidth="4" />
          <circle cx="195" cy="148" r="8" fill="#CBD5E1" />
          <text x="112" y="155" textAnchor="middle" fill="#94A3B8" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            Dark inside
          </text>
          <text x="112" y="330" textAnchor="middle" fill="#475569" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            A. Dark cupboard
          </text>
        </g>

        {/* B. Sunny Window */}
        <g transform="translate(298, 48)">
          <rect
            x="0"
            y="0"
            width="225"
            height="295"
            rx="18"
            fill="#E0F2FE"
            stroke={revealed ? '#059669' : '#0284C7'}
            strokeWidth={revealed ? 6 : 4}
          />
          <circle cx="172" cy="56" r="28" fill="#FACC15" />
          <line x1="112" y1="0" x2="112" y2="295" stroke="#FFFFFF" strokeWidth="8" />
          <line x1="0" y1="145" x2="225" y2="145" stroke="#FFFFFF" strokeWidth="8" />
          {/* Plant on sill */}
          <rect x="84" y="232" width="56" height="50" rx="8" fill="#EA580C" />
          <line x1="112" y1="232" x2="112" y2="178" stroke="#15803D" strokeWidth="8" />
          <ellipse cx="94" cy="196" rx="22" ry="11" fill="#22C55E" />
          <ellipse cx="130" cy="190" rx="22" ry="11" fill="#4ADE80" />
          <text x="112" y="330" textAnchor="middle" fill={revealed ? '#047857' : '#475569'} fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">
            B. Sunny window
          </text>
        </g>

        {/* C. Closed Box */}
        <g transform="translate(560, 48)">
          <rect x="0" y="65" width="225" height="230" rx="16" fill="#D97706" stroke="#78350F" strokeWidth="4" />
          <line x1="0" y1="125" x2="225" y2="125" stroke="#78350F" strokeWidth="4" />
          <text x="112" y="210" textAnchor="middle" fill="#FEF3C7" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            No light
          </text>
          <text x="112" y="330" textAnchor="middle" fill="#475569" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">
            C. Closed box
          </text>
        </g>
      </svg>
    );
  }

  // Q32: Garden with Plants, Animals, and Humans
  if (preset === 'q32_three_living_groups' || preset === 'garden_overview') {
    return (
      <div
        style={{
          width: 820,
          height: 430,
          backgroundColor: '#ECFDF5',
          border: '3px solid #86EFAC',
          borderRadius: 26,
          padding: 24,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: 18,
          alignItems: 'center',
        }}
      >
        {/* Plants */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, textAlign: 'center', border: '2px solid #BBF7D0' }}>
          <svg width="160" height="190" viewBox="0 0 160 190" style={{ margin: '0 auto' }}>
            <rect x="52" y="132" width="56" height="46" rx="8" fill="#EA580C" />
            <line x1="80" y1="132" x2="80" y2="54" stroke="#15803D" strokeWidth="9" />
            <ellipse cx="56" cy="96" rx="26" ry="12" fill="#22C55E" />
            <ellipse cx="104" cy="86" rx="26" ry="12" fill="#4ADE80" />
            <circle cx="80" cy="46" r="22" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
            <circle cx="80" cy="46" r="11" fill="#78350F" />
          </svg>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#15803D' }}>
            Plants
          </div>
        </div>

        {/* Animals */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, textAlign: 'center', border: '2px solid #FDE68A' }}>
          <svg width="180" height="190" viewBox="0 0 210 180" style={{ margin: '0 auto' }}>
            <SheepIllustration x={10} y={18} scale={1.0} breathing />
          </svg>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#B45309' }}>
            Animals
          </div>
        </div>

        {/* Humans */}
        <div style={{ backgroundColor: '#FFFFFF', borderRadius: 20, padding: 18, textAlign: 'center', border: '2px solid #BAE6FD' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <SaraCharacter scale={0.68} mood="happy" holdingMagnifier />
          </div>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#0369A1' }}>
            Humans
          </div>
        </div>
      </div>
    );
  }

  // Q33: Computer, Fire, Rabbit, Sun
  if (preset === 'q33_rabbit_vs_fire_sun') {
    const hop = Math.abs(Math.sin((frame / fps) * 4)) * -10;
    return (
      <svg width="820" height="410" viewBox="0 0 820 410" fill="none">
        <rect x="8" y="8" width="804" height="394" rx="26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
        {/* Computer */}
        <g transform="translate(30, 80)">
          <rect x="0" y="0" width="170" height="230" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <rect x="30" y="45" width="110" height="76" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="4" />
          <rect x="65" y="121" width="40" height="16" fill="#64748B" />
          <rect x="44" y="137" width="82" height="10" rx="4" fill="#475569" />
          <text x="85" y="198" textAnchor="middle" fill="#475569" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">Computer</text>
        </g>

        {/* Fire */}
        <g transform="translate(225, 80)">
          <rect x="0" y="0" width="170" height="230" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <g transform={`translate(85, 115) scale(${flicker})`}>
            <path d="M0 -55 C28 -25 36 12 0 32 C-36 12 -28 -25 0 -55 Z" fill="#F97316" />
            <path d="M0 -30 C16 -12 20 8 0 22 C-20 8 -16 -12 0 -30 Z" fill="#FACC15" />
          </g>
          <text x="85" y="198" textAnchor="middle" fill="#475569" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">Fire</text>
        </g>

        {/* Rabbit */}
        <g transform="translate(420, 80)">
          <rect
            x="0"
            y="0"
            width="170"
            height="230"
            rx="18"
            fill={revealed ? '#ECFDF5' : '#FFFFFF'}
            stroke={revealed ? '#059669' : '#CBD5E1'}
            strokeWidth={revealed ? 5 : 3}
          />
          <g transform={`translate(85, ${108 + hop})`}>
            <ellipse cx="-12" cy="-38" rx="9" ry="26" fill="#F1F5F9" stroke="#64748B" strokeWidth="3" />
            <ellipse cx="12" cy="-38" rx="9" ry="26" fill="#F1F5F9" stroke="#64748B" strokeWidth="3" />
            <circle cx="0" cy="0" r="28" fill="#FFFFFF" stroke="#64748B" strokeWidth="3" />
            <circle cx="-9" cy="-4" r="3.5" fill="#1E293B" />
            <circle cx="9" cy="-4" r="3.5" fill="#1E293B" />
            <ellipse cx="0" cy="6" rx="5" ry="3.5" fill="#FB7185" />
          </g>
          <text x="85" y="198" textAnchor="middle" fill={revealed ? '#047857' : '#475569'} fontSize="22" fontWeight="800" fontFamily="Outfit, sans-serif">
            Rabbit
          </text>
        </g>

        {/* Sun */}
        <g transform="translate(615, 80)">
          <rect x="0" y="0" width="170" height="230" rx="18" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          <circle cx="85" cy="98" r="36" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
          <text x="85" y="198" textAnchor="middle" fill="#475569" fontSize="22" fontWeight="700" fontFamily="Outfit, sans-serif">Sun</text>
        </g>
      </svg>
    );
  }

  // Q1, Q3, Q5, Q16, Q19, Q20, Ch4 Overview — Clean 3-Card Illustrated Showcase
  const cardSets: Record<
    string,
    { title: string; subtitle: string; bg: string; border: string; icon: string; highlight?: boolean }[]
  > = {
    q1_sheep_chair_car: [
      { title: 'Chair', subtitle: 'Does not grow', bg: '#F8FAFC', border: '#CBD5E1', icon: 'chair' },
      { title: 'Sheep', subtitle: 'Eats, breathes, grows', bg: '#ECFDF5', border: '#059669', icon: 'sheep', highlight: true },
      { title: 'Toy Car', subtitle: 'Only rolls if pushed', bg: '#F8FAFC', border: '#CBD5E1', icon: 'car' },
    ],
    q3_candle_sheep_plant: [
      { title: 'Candle', subtitle: 'Burns wax · Not alive', bg: '#FEF2F2', border: '#EF4444', icon: 'candle', highlight: true },
      { title: 'Sheep', subtitle: 'Living animal', bg: '#ECFDF5', border: '#86EFAC', icon: 'sheep' },
      { title: 'Plant', subtitle: 'Living green plant', bg: '#ECFDF5', border: '#86EFAC', icon: 'plant' },
    ],
    q5_bee_sunflower_pairs: [
      { title: 'Bee & Sunflower', subtitle: 'Both living!', bg: '#ECFDF5', border: '#059669', icon: 'bee-flower', highlight: true },
      { title: 'Robot & Sheep', subtitle: 'Only 1 living', bg: '#F8FAFC', border: '#CBD5E1', icon: 'robot' },
      { title: 'Chair & Rock', subtitle: 'Both non-living', bg: '#F8FAFC', border: '#CBD5E1', icon: 'chair' },
    ],
    alive_dead_nonliving: [
      { title: 'Alive', subtitle: 'Living right now (green leaf)', bg: '#ECFDF5', border: '#10B981', icon: 'plant' },
      { title: 'Dead', subtitle: 'Once alive, now stopped (dry leaf)', bg: '#FEF3C7', border: '#D97706', icon: 'dry-leaf' },
      { title: 'Non-living', subtitle: 'Never alive (robot or book)', bg: '#F0F9FF', border: '#0284C7', icon: 'robot' },
    ],
    q16_gentle_fly_dead: [
      { title: 'Alive Before', subtitle: 'Used to fly & eat', bg: '#ECFDF5', border: '#A7F3D0', icon: 'fly-alive' },
      { title: 'Stopped Forever', subtitle: 'No life processes', bg: '#FFFBEB', border: '#D97706', icon: 'fly-still', highlight: true },
      { title: 'Word: Dead', subtitle: 'Gentle science term', bg: '#F8FAFC', border: '#94A3B8', icon: 'dry-leaf' },
    ],
    q19_nonliving_objects: [
      { title: 'Bag & Book', subtitle: 'Everyday non-living objects', bg: '#F0F9FF', border: '#0284C7', icon: 'book', highlight: true },
      { title: 'Phone & Doll', subtitle: 'Non-living toys & tools', bg: '#F8FAFC', border: '#CBD5E1', icon: 'phone' },
      { title: 'Chair & Rock', subtitle: 'Cannot grow or breathe', bg: '#F8FAFC', border: '#CBD5E1', icon: 'chair' },
    ],
    q20_living_examples: [
      { title: 'Plant & Butterfly', subtitle: 'Grow, breathe & live!', bg: '#ECFDF5', border: '#059669', icon: 'bee-flower', highlight: true },
      { title: 'Sheep & Rabbit', subtitle: 'Living animals', bg: '#ECFDF5', border: '#86EFAC', icon: 'sheep' },
      { title: 'Not Phone or Doll', subtitle: 'Objects are non-living', bg: '#FEF2F2', border: '#FECACA', icon: 'phone' },
    ],
  };

  const items = cardSets[preset] ?? cardSets.q1_sheep_chair_car;

  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'sheep':
        return (
          <svg width="160" height="120" viewBox="0 0 210 165">
            <SheepIllustration x={12} y={8} scale={0.9} breathing />
          </svg>
        );
      case 'chair':
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <rect x="34" y="20" width="52" height="44" rx="6" fill="#D97706" stroke="#78350F" strokeWidth="4" />
            <rect x="30" y="64" width="60" height="14" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="4" />
            <line x1="38" y1="78" x2="38" y2="108" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
            <line x1="82" y1="78" x2="82" y2="108" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          </svg>
        );
      case 'car':
        return (
          <svg width="140" height="120" viewBox="0 0 140 120">
            <rect x="20" y="54" width="100" height="34" rx="10" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
            <path d="M38 54 L52 30 L88 30 L102 54 Z" fill="#FCA5A5" stroke="#991B1B" strokeWidth="4" />
            <circle cx="42" cy="90" r="13" fill="#1E293B" />
            <circle cx="98" cy="90" r="13" fill="#1E293B" />
          </svg>
        );
      case 'candle':
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <rect x="44" y="48" width="32" height="58" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
            <g transform={`translate(60, 32) scale(${flicker})`}>
              <path d="M0 -22 C12 -8 12 10 0 14 C-12 10 -12 -8 0 -22 Z" fill="#F97316" />
              <path d="M0 -10 C6 -2 6 6 0 10 C-6 6 -6 -2 0 -10 Z" fill="#FEF08A" />
            </g>
          </svg>
        );
      case 'plant':
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <rect x="40" y="80" width="40" height="30" rx="6" fill="#EA580C" />
            <line x1="60" y1="80" x2="60" y2="34" stroke="#15803D" strokeWidth="7" />
            <ellipse cx="42" cy="54" rx="20" ry="10" fill="#22C55E" />
            <ellipse cx="78" cy="46" rx="20" ry="10" fill="#4ADE80" />
          </svg>
        );
      case 'bee-flower':
        return (
          <svg width="140" height="120" viewBox="0 0 140 120">
            <line x1="48" y1="108" x2="48" y2="52" stroke="#15803D" strokeWidth="7" />
            <circle cx="48" cy="48" r="22" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" />
            <circle cx="48" cy="48" r="11" fill="#78350F" />
            <g transform={`translate(100, ${42 + Math.sin(frame / 5) * 6})`}>
              <ellipse cx="0" cy="0" rx="18" ry="12" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
              <line x1="-5" y1="-11" x2="-5" y2="11" stroke="#1E293B" strokeWidth="4" />
              <line x1="5" y1="-11" x2="5" y2="11" stroke="#1E293B" strokeWidth="4" />
            </g>
          </svg>
        );
      case 'robot':
        return <PipRobot scale={0.54} mood="happy" />;
      case 'dry-leaf':
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <path d="M26 84 C32 34 74 22 96 34 C90 74 60 96 26 84 Z" fill="#D97706" stroke="#78350F" strokeWidth="3.5" />
            <line x1="26" y1="84" x2="84" y2="42" stroke="#78350F" strokeWidth="3" />
          </svg>
        );
      case 'book':
        return (
          <svg width="130" height="120" viewBox="0 0 130 120">
            <rect x="24" y="28" width="82" height="66" rx="8" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="4" />
            <line x1="42" y1="28" x2="42" y2="94" stroke="#93C5FD" strokeWidth="4" />
            <rect x="52" y="46" width="40" height="14" rx="4" fill="#FFFFFF" />
          </svg>
        );
      case 'phone':
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <rect x="38" y="18" width="44" height="84" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
            <rect x="44" y="28" width="32" height="58" rx="4" fill="#38BDF8" />
            <circle cx="60" cy="94" r="3.5" fill="#94A3B8" />
          </svg>
        );
      default:
        return (
          <svg width="120" height="120" viewBox="0 0 120 120">
            <ellipse cx="60" cy="64" rx="22" ry="13" fill="#64748B" stroke="#1E293B" strokeWidth="3" />
            <ellipse cx="52" cy="48" rx="14" ry="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
            <ellipse cx="68" cy="48" rx="14" ry="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          </svg>
        );
    }
  };

  return (
    <div style={{ width: 820, height: 390, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
      {items.map((item, idx) => {
        const showHighlight = revealed && item.highlight;
        return (
          <div
            key={idx}
            style={{
              backgroundColor: showHighlight ? item.bg : '#FFFFFF',
              border: `${showHighlight ? 5 : 3}px solid ${showHighlight ? item.border : '#CBD5E1'}`,
              borderRadius: 24,
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {renderIcon(item.icon)}
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 25, fontWeight: 800, color: '#0F172A' }}>
                {item.title}
              </div>
              {revealed && (
                <div style={{ fontSize: 18, color: '#475569', marginTop: 6, fontWeight: 600 }}>
                  {item.subtitle}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 8. Unified ScienceVisualStage Dispatcher (maps all 43 VisualPresets!)
 * ============================================================================ */
export const ScienceVisualStage: React.FC<{
  preset: VisualPreset;
  revealed: boolean;
}> = ({ preset, revealed }) => {
  switch (preset) {
    case 'q2_robot_vs_animal':
    case 'q15_robot_no_breath':
      return <RobotComparison revealed={revealed} />;

    case 'q4_bean_seed_sprout':
    case 'plant_growth_timelapse':
      return <BeanGermination showLabels={revealed} />;

    case 'q6_seed_needs':
      return <BeanGermination showLabels={revealed} highlightPart="seed-needs" />;

    case 'q7_roots_down':
      return <BeanGermination showLabels={revealed} highlightPart={revealed ? 'root' : 'none'} />;

    case 'q8_dry_to_moist_soil':
      return <BeanGermination showLabels={false} highlightPart={revealed ? 'dry-to-moist' : 'none'} />;

    case 'q35_stem_up_root_down':
      // CRITICAL: Labels hidden during thinking, revealed ONLY after countdown!
      return <BeanGermination showLabels={revealed} highlightPart={revealed ? 'stem' : 'none'} />;

    case 'q10_sunlight_food':
    case 'q22_plant_make_food':
      return <AnimatedPlant mode="sunlight-food" revealed={revealed} />;

    case 'q21_plant_grow':
    case 'q30_plant_changes_grow':
    case 'living_things_change':
      return <AnimatedPlant mode="grow" revealed={revealed} />;

    case 'q31_plant_becomes_bigger':
      return <AnimatedPlant mode="bigger" revealed={revealed} />;

    case 'q24_plant_breathe':
      return <AnimatedPlant mode="breathe" revealed={revealed} />;

    case 'q11_ducklings_to_duck':
      return <AnimalGrowth mode="ducklings" />;

    case 'q12_butterfly_lifecycle':
      return <ButterflyLifeCycle highlightCaterpillar={revealed} />;

    case 'q13_kitten_chick_grow':
    case 'animal_farm_garden':
      return <AnimalGrowth mode="kitten-chick" />;

    case 'q14_honeybee_flying':
      return <AnimalGrowth mode="honeybee" />;

    case 'bean_jar_overview':
      return <BeanJarExperiment mode="dual-overview" showLabels={false} />;

    case 'q25_bean_splitting':
      return <BeanJarExperiment mode="splitting" showLabels={false} />;

    case 'q26_brown_soil':
      return <BeanJarExperiment mode="dual-overview" showLabels={false} />;

    case 'q27_cotton_wool_closeup':
    case 'q28_root_part_of_plant':
      return revealed ? (
        <BeanJarExperiment mode="closeup-compare" />
      ) : (
        <BeanJarExperiment mode="jar-only" showLabels={false} />
      );

    case 'q29_glass_jar_labelled':
      return <BeanJarExperiment mode="jar-only" showLabels={revealed} />;

    default:
      return <LivingThingComparison preset={preset} revealed={revealed} />;
  }
};

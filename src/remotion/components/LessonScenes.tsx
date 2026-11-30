import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { VideoConfig } from '../../data/configSchema';
import {
  ChapterInfo,
  COMPLETION_NARRATION,
  INTRO_CONTENT,
  MEMORY_MAP_BRANCHES,
  QuestionItem,
  SPECIAL_REVISION_ITEMS,
  SpecialRevisionItem,
} from '../../data/questionBank';
import type {
  AudioPlacement,
  QuestionTimingBreakdown,
  SubtitleCue,
} from '../../data/timeline';
import { CelebrationStars, GardenBackdrop, PipRobot, SaraCharacter } from './Characters';
import {
  AnimatedPlant,
  BeanJarExperiment,
  LivingThingComparison,
  RobotComparison,
  ScienceVisualStage,
} from './ScienceVisuals';

/* ============================================================================
 * 1. ProgressIndicator — subtle top bar inside safe margin
 * ============================================================================ */
export const ProgressIndicator: React.FC<{
  label: string;
  progress: number;
  accentColor?: string;
}> = ({ label, progress, accentColor = '#059669' }) => {
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <div
      style={{
        position: 'absolute',
        top: 26,
        left: 64,
        right: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 24,
        zIndex: 30,
      }}
    >
      <div
        style={{
          fontFamily: 'Outfit, sans-serif',
          fontSize: 22,
          fontWeight: 700,
          color: '#1E293B',
          backgroundColor: 'rgba(255,255,255,0.9)',
          padding: '8px 20px',
          borderRadius: 12,
          border: '2px solid rgba(15,23,42,0.08)',
        }}
      >
        Science Explorer · {label}
      </div>

      <div
        style={{
          flex: 1,
          maxWidth: 420,
          height: 12,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.85)',
          border: '2px solid rgba(15,23,42,0.08)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${clamped * 100}%`,
            height: '100%',
            backgroundColor: accentColor,
            borderRadius: 999,
          }}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. SubtitleTrack — large, high-contrast synchronized captions at safe bottom margin
 * ============================================================================ */
export const SubtitleTrack: React.FC<{
  subtitles: SubtitleCue[];
  visible: boolean;
}> = ({ subtitles, visible }) => {
  const frame = useCurrentFrame();
  if (!visible) return null;

  const active = subtitles.find((s) => frame >= s.startFrame && frame <= s.endFrame);
  if (!active) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 34,
        left: 110,
        right: 110,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(15, 23, 42, 0.88)',
          color: '#FFFFFF',
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: 31,
          fontWeight: 600,
          lineHeight: 1.35,
          textAlign: 'center',
          padding: '14px 34px',
          borderRadius: 18,
          maxWidth: 1480,
          boxShadow: '0 8px 24px rgba(15,23,42,0.22)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. NarrationTrack — synchronized narration clips + soft instrumental BGM + gentle reveal chimes
 * ============================================================================ */
export const NarrationTrack: React.FC<{
  audioClips: AudioPlacement[];
  revealFrames: number[];
  config: VideoConfig;
}> = ({ audioClips, revealFrames, config }) => {
  if (!config.enableAudio) return null;

  return (
    <>
      {/* Soft cheerful instrumental music looping gently underneath narration */}
      {config.musicVolume > 0 && (
        <Audio
          src={staticFile('audio/background-music.wav')}
          volume={config.musicVolume}
          loop
        />
      )}

      {/* Teacher narration clips synchronized to exact timeline startFrames */}
      {audioClips
        .filter((clip) => clip.generated)
        .map((clip) => (
          <Sequence
            key={clip.id}
            from={clip.startFrame}
            durationInFrames={Math.max(15, clip.durationFrames + 12)}
          >
            <Audio
              src={staticFile(clip.file.replace(/^\//, ''))}
              playbackRate={clip.playbackRate}
              volume={1}
            />
          </Sequence>
        ))}

      {/* Soft non-startling bell chime when an answer unlocks */}
      {revealFrames.map((rf, i) => (
        <Sequence key={`chime-${i}`} from={rf} durationInFrames={45}>
          <Audio src={staticFile('audio/chime-reveal.wav')} volume={0.35} />
        </Sequence>
      ))}
    </>
  );
};

/* ============================================================================
 * 4. AnimatedIntro
 * ============================================================================ */
export const AnimatedIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });
  const charsY = interpolate(frame, [0, fps * 0.8], [50, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cardOpacity = interpolate(frame, [fps * 0.4, fps * 1.1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant="meadow" />
      <CelebrationStars startFrame={12} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '88px 96px 140px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            textAlign: 'center',
            transform: `scale(${titleScale})`,
          }}
        >
          <div
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 26,
              fontWeight: 700,
              color: '#047857',
              letterSpacing: '0.02em',
              marginBottom: 10,
            }}
          >
            {INTRO_CONTENT.gradeLabel}
          </div>
          <h1
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 92,
              fontWeight: 800,
              color: '#0F172A',
              margin: 0,
              lineHeight: 1.05,
            }}
          >
            {INTRO_CONTENT.title}
          </h1>
          <div
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 44,
              fontWeight: 700,
              color: '#059669',
              marginTop: 12,
            }}
          >
            {INTRO_CONTENT.subtitle}
          </div>
        </div>

        {/* Characters + Welcome Guide */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 64,
            transform: `translateY(${charsY}px)`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <SaraCharacter scale={1.18} mood="happy" holdingMagnifier />
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 26, fontWeight: 700, color: '#1E293B', marginTop: 8 }}>
              Sara
            </div>
          </div>

          <div
            style={{
              opacity: cardOpacity,
              backgroundColor: 'rgba(255,255,255,0.94)',
              border: '3px solid #A7F3D0',
              borderRadius: 28,
              padding: '30px 38px',
              maxWidth: 660,
              boxShadow: '0 16px 36px rgba(15,23,42,0.08)',
              marginBottom: 42,
            }}
          >
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 32, fontWeight: 800, color: '#065F46', marginBottom: 14 }}>
              How We Learn Together
            </div>
            <div
              style={{
                fontFamily: 'Plus Jakarta Sans, system-ui, sans-serif',
                fontSize: 25,
                color: '#334155',
                lineHeight: 1.55,
                fontWeight: 500,
              }}
            >
              1. Watch each science concept come alive.<br />
              2. Listen to the question and think carefully.<br />
              3. Pause anytime if you need more thinking time!
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <PipRobot scale={1.15} mood="happy" />
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 26, fontWeight: 700, color: '#1E293B', marginTop: 8 }}>
              Pip the Robot
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 5. ChapterTitle
 * ============================================================================ */
export const ChapterTitle: React.FC<{ chapter: ChapterInfo }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });
  const slideUp = interpolate(frame, [0, fps * 0.5], [34, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant={chapter.id === 'ch6' ? 'lab' : chapter.id === 'ch3' ? 'farm' : 'meadow'} />
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 96,
        }}
      >
        <div
          style={{
            transform: `scale(${pop}) translateY(${slideUp}px)`,
            backgroundColor: 'rgba(255,255,255,0.96)',
            border: `4px solid ${chapter.accentColor}`,
            borderRadius: 36,
            padding: '64px 86px',
            maxWidth: 1320,
            width: '100%',
            textAlign: 'center',
            boxShadow: '0 22px 48px rgba(15,23,42,0.1)',
          }}
        >
          <div
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 32,
              fontWeight: 700,
              color: chapter.accentColor,
              marginBottom: 16,
            }}
          >
            Chapter {chapter.number}
            {chapter.priority ? ' · Special Focus Chapter' : ''}
          </div>
          <h2
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 74,
              fontWeight: 800,
              color: '#0F172A',
              margin: 0,
              lineHeight: 1.12,
            }}
          >
            {chapter.title}
          </h2>
          <p
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 32,
              fontWeight: 500,
              color: '#475569',
              marginTop: 22,
              marginBottom: 0,
            }}
          >
            {chapter.subtitle}
          </p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 6. TeachingScene
 * ============================================================================ */
export const TeachingScene: React.FC<{ chapter: ChapterInfo }> = ({ chapter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, fps * 0.4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant={chapter.id === 'ch6' ? 'lab' : chapter.id === 'ch3' ? 'farm' : 'meadow'} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '100px 76px 145px',
          display: 'grid',
          gridTemplateColumns: '1fr 1.18fr',
          gap: 44,
          alignItems: 'center',
          opacity: fadeIn,
        }}
      >
        {/* Left: Simple Concept Points + Sara/Pip */}
        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.95)',
            border: `3px solid ${chapter.accentColor}40`,
            borderRadius: 30,
            padding: '38px 40px',
            boxShadow: '0 14px 36px rgba(15,23,42,0.06)',
          }}
        >
          <div
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 24,
              fontWeight: 700,
              color: chapter.accentColor,
              marginBottom: 8,
            }}
          >
            Chapter {chapter.number} · Let&apos;s Learn!
          </div>
          <h3
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 44,
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 26px 0',
              lineHeight: 1.15,
            }}
          >
            {chapter.title}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {chapter.keyPoints.map((pt, idx) => {
              const pointOpacity = interpolate(frame, [fps * (0.4 + idx * 1.1), fps * (0.9 + idx * 1.1)], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
              return (
                <div
                  key={idx}
                  style={{
                    opacity: pointOpacity,
                    backgroundColor: chapter.surfaceTint,
                    borderRadius: 16,
                    padding: '16px 20px',
                    fontFamily: 'Plus Jakarta Sans, sans-serif',
                    fontSize: 25,
                    fontWeight: 600,
                    color: '#1E293B',
                    lineHeight: 1.4,
                  }}
                >
                  {idx + 1}. {pt}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Bespoke Animated Science Demonstration */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
          }}
        >
          <ScienceVisualStage preset={chapter.teachingVisual} revealed />
          {chapter.id === 'ch5' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <AnimatedPlant mode="bend-to-light" revealed />
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 7. ThinkingCountdown — Strictly neutral ring, starts ONLY after question narration finishes!
 * ============================================================================ */
export const ThinkingCountdown: React.FC<{
  thinkingFrame: number;
  totalThinkingFrames: number;
}> = ({ thinkingFrame, totalThinkingFrames }) => {
  const { fps } = useVideoConfig();
  const remainingFrames = Math.max(0, totalThinkingFrames - thinkingFrame);
  const secondsLeft = Math.ceil(remainingFrames / fps);
  const progress = Math.max(0, Math.min(1, thinkingFrame / Math.max(1, totalThinkingFrames)));

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * progress;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        backgroundColor: '#FFFFFF',
        border: '3px solid #94A3B8',
        borderRadius: 24,
        padding: '16px 28px',
        boxShadow: '0 8px 20px rgba(15,23,42,0.06)',
      }}
    >
      <svg width="136" height="136" viewBox="0 0 136 136">
        <circle cx="68" cy="68" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="11" />
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke="#475569"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 68 68)"
        />
        <text
          x="68"
          y="80"
          textAnchor="middle"
          fill="#0F172A"
          fontSize="44"
          fontWeight="800"
          fontFamily="IBM Plex Mono, monospace"
        >
          {secondsLeft}
        </text>
      </svg>

      <div>
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 30, fontWeight: 800, color: '#0F172A' }}>
          Thinking Time
        </div>
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 22, color: '#475569', marginTop: 4 }}>
          Pause the video if you need more time!
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 8. MultipleChoiceQuestion — Zero early hints during prompt & thinking!
 * ============================================================================ */
export const MultipleChoiceQuestion: React.FC<{
  question: QuestionItem;
  revealed: boolean;
}> = ({ question, revealed }) => {
  const options = question.options ?? [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {options.map((opt) => {
        // STRICT RULE: Never highlight correct option before revealed === true!
        const isCorrect = revealed && opt.label === question.correctAnswerLabel;
        const isMuted = revealed && opt.label !== question.correctAnswerLabel;

        return (
          <div
            key={opt.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              padding: '20px 26px',
              borderRadius: 20,
              backgroundColor: isCorrect ? '#DCFCE7' : '#FFFFFF',
              border: `3.5px solid ${isCorrect ? '#059669' : '#CBD5E1'}`,
              opacity: isMuted ? 0.52 : 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  backgroundColor: isCorrect ? '#059669' : '#F1F5F9',
                  color: isCorrect ? '#FFFFFF' : '#0F172A',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'Outfit, sans-serif',
                  fontSize: 28,
                  fontWeight: 800,
                  flexShrink: 0,
                }}
              >
                {opt.label}
              </div>
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 30,
                  fontWeight: 700,
                  color: '#0F172A',
                }}
              >
                {opt.text}
              </div>
            </div>

            {isCorrect && (
              <div
                style={{
                  fontFamily: 'Outfit, sans-serif',
                  fontSize: 24,
                  fontWeight: 800,
                  color: '#047857',
                }}
              >
                ✓ Correct
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
 * 9. OpenAnswerQuestion — Blank answer box during thinking; revealed answer after countdown
 * ============================================================================ */
export const OpenAnswerQuestion: React.FC<{
  question: QuestionItem;
  revealed: boolean;
}> = ({ question, revealed }) => {
  if (!revealed) {
    return (
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '3.5px dashed #94A3B8',
          borderRadius: 24,
          padding: '44px 36px',
          textAlign: 'center',
          minHeight: 210,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
        }}
      >
        <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 30, fontWeight: 700, color: '#475569' }}>
          Your Answer Area
        </div>
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 23, color: '#64748B' }}>
          {question.openAnswerHint ?? 'Say or write your answer before the countdown ends.'}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: '#ECFDF5',
        border: '4px solid #059669',
        borderRadius: 24,
        padding: '30px 34px',
      }}
    >
      <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 23, fontWeight: 800, color: '#047857', marginBottom: 8 }}>
        ✓ {question.correctAnswerLabel}
      </div>
      <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 40, fontWeight: 800, color: '#0F172A', lineHeight: 1.2 }}>
        {question.correctAnswerDisplay}
      </div>
      {question.extraExamples && question.extraExamples.length > 0 && (
        <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 22, color: '#065F46', marginTop: 14, fontWeight: 600 }}>
          More examples: {question.extraExamples.join(' · ')}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 10. AnswerReveal & ExplanationScene
 * ============================================================================ */
export const AnswerReveal: React.FC<{ question: QuestionItem; revealFrame: number }> = ({
  question,
  revealFrame,
}) => {
  const { fps } = useVideoConfig();
  const pop = spring({ frame: revealFrame, fps, config: { damping: 12, stiffness: 120 } });

  return (
    <div
      style={{
        transform: `scale(${pop})`,
        backgroundColor: '#DCFCE7',
        border: '3px solid #059669',
        borderRadius: 22,
        padding: '20px 26px',
        marginTop: 18,
      }}
    >
      <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 26, fontWeight: 800, color: '#047857' }}>
        ✓ Answer: {question.correctAnswerDisplay}
      </div>
      <div
        style={{
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: 23,
          fontWeight: 600,
          color: '#1E293B',
          marginTop: 8,
          lineHeight: 1.4,
        }}
      >
        {question.explanationText}
      </div>
    </div>
  );
};

export const ExplanationScene: React.FC<{
  question: QuestionItem;
  revealed: boolean;
}> = ({ question, revealed }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <ScienceVisualStage preset={question.visualPreset} revealed={revealed} />
    </div>
  );
};

/* ============================================================================
 * 11. QuestionScene — Strict 3-phase orchestrator (Prompt -> Thinking -> Reveal/Explanation)
 * ============================================================================ */
export const QuestionScene: React.FC<{
  question: QuestionItem;
  chapter: ChapterInfo;
  timing: QuestionTimingBreakdown;
}> = ({ question, chapter, timing }) => {
  const frame = useCurrentFrame();

  const isPrompt = frame < timing.thinkingStartOffset;
  const isThinking = frame >= timing.thinkingStartOffset && frame < timing.revealStartOffset;
  const isRevealed = frame >= timing.revealStartOffset;

  const thinkingLocalFrame = Math.max(0, frame - timing.thinkingStartOffset);
  const revealLocalFrame = Math.max(0, frame - timing.revealStartOffset);

  return (
    <AbsoluteFill>
      <GardenBackdrop variant={chapter.id === 'ch6' ? 'lab' : chapter.id === 'ch3' ? 'farm' : 'meadow'} />

      {isRevealed && <CelebrationStars startFrame={timing.revealStartOffset} />}

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '96px 72px 142px',
          display: 'grid',
          gridTemplateColumns: '1fr 1.05fr',
          gap: 44,
          alignItems: 'center',
        }}
      >
        {/* Left Column: Question Card + Options / Blank Area + Countdown OR Explanation */}
        <div
          style={{
            backgroundColor: 'rgba(255,255,255,0.96)',
            border: '3px solid #E2E8F0',
            borderRadius: 30,
            padding: '34px 38px',
            boxShadow: '0 14px 34px rgba(15,23,42,0.06)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 14,
            }}
          >
            <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 24, fontWeight: 800, color: chapter.accentColor }}>
              Question {question.id} of 35
            </div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 20, fontWeight: 700, color: '#64748B' }}>
              {isPrompt ? 'Listen carefully' : isThinking ? 'Your turn to think' : 'Answer & Explanation'}
            </div>
          </div>

          <h3
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 38,
              fontWeight: 800,
              color: '#0F172A',
              margin: '0 0 24px 0',
              lineHeight: 1.2,
            }}
          >
            {question.question}
          </h3>

          {question.type === 'multiple-choice' ? (
            <MultipleChoiceQuestion question={question} revealed={isRevealed} />
          ) : (
            <OpenAnswerQuestion question={question} revealed={isRevealed} />
          )}

          {/* Phase Footer: Reading indicator -> Neutral Thinking Countdown -> Answer Explanation */}
          <div style={{ marginTop: 22 }}>
            {isPrompt && (
              <div
                style={{
                  backgroundColor: '#F8FAFC',
                  border: '2px solid #CBD5E1',
                  borderRadius: 16,
                  padding: '16px 22px',
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontSize: 22,
                  fontWeight: 600,
                  color: '#475569',
                }}
              >
                Listen to the question... Thinking timer starts next!
              </div>
            )}

            {isThinking && (
              <ThinkingCountdown
                thinkingFrame={thinkingLocalFrame}
                totalThinkingFrames={timing.thinkingFrames}
              />
            )}

            {isRevealed && <AnswerReveal question={question} revealFrame={revealLocalFrame} />}
          </div>
        </div>

        {/* Right Column: Visual Stage (non-spoiling during thinking, full proof on reveal) */}
        <ExplanationScene question={question} revealed={isRevealed} />
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 12. Chapter 6 Closing Fully Labelled Bean Experiment Diagram
 * ============================================================================ */
export const BeanLabelledDiagramScene: React.FC = () => {
  return (
    <AbsoluteFill>
      <GardenBackdrop variant="lab" />
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '96px 80px 145px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 22,
        }}
      >
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: 52, fontWeight: 800, color: '#0F172A', margin: 0 }}>
          Complete Labelled Bean Growing Experiment
        </h2>
        <div style={{ transform: 'scale(1.18)', transformOrigin: 'center' }}>
          <BeanJarExperiment mode="labelled-review" showLabels />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 13. SpecialRevisionScene — 5 Side-by-Side Animated Comparisons (zero mention of mistakes/scores)
 * ============================================================================ */
export const SpecialRevisionIntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant="meadow" />
      <CelebrationStars startFrame={5} />
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 90,
        }}
      >
        <div
          style={{
            transform: `scale(${pop})`,
            backgroundColor: 'rgba(255,255,255,0.96)',
            border: '4px solid #059669',
            borderRadius: 36,
            padding: '58px 80px',
            textAlign: 'center',
            maxWidth: 1300,
          }}
        >
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 30, fontWeight: 800, color: '#059669', marginBottom: 14 }}>
            Special Revision Challenge
          </div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: 70, fontWeight: 800, color: '#0F172A', margin: 0 }}>
            5 Big Science Ideas to Remember
          </h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 54, marginTop: 32 }}>
            <SaraCharacter scale={0.9} mood="celebrating" holdingMagnifier />
            <PipRobot scale={0.9} mood="happy" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const SpecialRevisionScene: React.FC<{ item: SpecialRevisionItem }> = ({ item }) => {
  return (
    <AbsoluteFill>
      <GardenBackdrop variant={item.visualKey === 'rev_cotton_soil_root' ? 'lab' : 'meadow'} />
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '96px 84px 145px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 26,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 26, fontWeight: 800, color: '#059669' }}>
            Memory Challenge {item.number} of {SPECIAL_REVISION_ITEMS.length}
          </div>
          <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: 54, fontWeight: 800, color: '#0F172A', margin: '6px 0' }}>
            {item.title}
          </h2>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 26, fontWeight: 600, color: '#475569' }}>
            {item.summary}
          </div>
        </div>

        <div style={{ transform: 'scale(1.12)', transformOrigin: 'center' }}>
          {item.visualKey === 'rev_robot_not_alive' && <RobotComparison revealed />}
          {item.visualKey === 'rev_living_vs_nonliving' && (
            <LivingThingComparison preset="q20_living_examples" revealed />
          )}
          {item.visualKey === 'rev_needs_vs_actions' && (
            <LivingThingComparison preset="plants_need_vs_do" revealed />
          )}
          {item.visualKey === 'rev_cotton_soil_root' && <BeanJarExperiment mode="closeup-compare" />}
          {item.visualKey === 'rev_plants_change_grow' && <AnimatedPlant mode="bigger" revealed />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 14. MemoryMap — Center "Living Things" + 9 individually animated radiating branches
 * ============================================================================ */
export const MemoryMap: React.FC<{
  branchOffsets: { branchId: string; startOffset: number; durationFrames: number }[];
}> = ({ branchOffsets }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cx = 960;
  const cy = 490;
  const rx = 595;
  const ry = 315;

  const centerPop = spring({ frame, fps, config: { damping: 14, stiffness: 110 } });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant="meadow" />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
          {MEMORY_MAP_BRANCHES.map((branch, idx) => {
            const offset = branchOffsets[idx]?.startOffset ?? idx * fps * 3;
            const visible = frame >= offset;
            const grow = visible
              ? spring({
                  frame: Math.max(0, frame - offset),
                  fps,
                  config: { damping: 14, stiffness: 120 },
                })
              : 0;
            const isActive =
              frame >= offset &&
              frame < offset + (branchOffsets[idx]?.durationFrames ?? fps * 4);

            const rad = (branch.angleDeg * Math.PI) / 180;
            const bx = cx + Math.cos(rad) * rx;
            const by = cy + Math.sin(rad) * ry;

            return (
              <g key={branch.id} opacity={grow}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={cx + (bx - cx) * grow}
                  y2={cy + (by - cy) * grow}
                  stroke={branch.color}
                  strokeWidth={isActive ? 8 : 5}
                  strokeLinecap="round"
                />
              </g>
            );
          })}
        </svg>

        {/* Central Hub: Living Things */}
        <div
          style={{
            position: 'absolute',
            left: cx - 155,
            top: cy - 86,
            width: 310,
            height: 172,
            borderRadius: 999,
            backgroundColor: '#059669',
            border: '6px solid #FFFFFF',
            boxShadow: '0 18px 40px rgba(5,150,105,0.32)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            transform: `scale(${centerPop})`,
            zIndex: 20,
          }}
        >
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 38, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.1 }}>
            Living<br />Things
          </div>
          <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 18, color: '#D1FAE5', fontWeight: 600, marginTop: 4 }}>
            Memory Map
          </div>
        </div>

        {/* 9 Individual Branch Cards */}
        {MEMORY_MAP_BRANCHES.map((branch, idx) => {
          const offset = branchOffsets[idx]?.startOffset ?? idx * fps * 3;
          const visible = frame >= offset;
          if (!visible) return null;

          const pop = spring({
            frame: Math.max(0, frame - offset),
            fps,
            config: { damping: 13, stiffness: 120 },
          });
          const isActive =
            frame >= offset &&
            frame < offset + (branchOffsets[idx]?.durationFrames ?? fps * 4);

          const rad = (branch.angleDeg * Math.PI) / 180;
          const bx = cx + Math.cos(rad) * rx;
          const by = cy + Math.sin(rad) * ry;

          return (
            <div
              key={branch.id}
              style={{
                position: 'absolute',
                left: bx - 155,
                top: by - 46,
                width: 310,
                backgroundColor: isActive ? '#FFFFFF' : 'rgba(255,255,255,0.95)',
                border: `${isActive ? 5 : 3}px solid ${branch.color}`,
                borderRadius: 20,
                padding: '12px 18px',
                textAlign: 'center',
                transform: `scale(${pop * (isActive ? 1.07 : 1)})`,
                boxShadow: isActive ? '0 14px 30px rgba(15,23,42,0.16)' : '0 6px 16px rgba(15,23,42,0.06)',
                zIndex: isActive ? 25 : 15,
              }}
            >
              <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 22, fontWeight: 800, color: branch.color }}>
                {branch.index}. {branch.label}
              </div>
              <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontSize: 16, fontWeight: 600, color: '#475569', marginTop: 3 }}>
                {branch.shortDetail}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 15. CompletionScene — Exact required closing quote & celebration
 * ============================================================================ */
export const CompletionScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });

  return (
    <AbsoluteFill>
      <GardenBackdrop variant="meadow" />
      <CelebrationStars startFrame={0} />
      <CelebrationStars startFrame={Math.round(fps * 1.5)} />

      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '95px 96px 145px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        <div
          style={{
            transform: `scale(${pop})`,
            backgroundColor: 'rgba(255,255,255,0.96)',
            border: '4px solid #059669',
            borderRadius: 36,
            padding: '50px 72px',
            maxWidth: 1380,
            textAlign: 'center',
            boxShadow: '0 22px 48px rgba(15,23,42,0.1)',
          }}
        >
          <div style={{ fontFamily: 'Outfit, sans-serif', fontSize: 32, fontWeight: 800, color: '#059669', marginBottom: 14 }}>
            Science Explorer Complete!
          </div>
          <h2
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 52,
              fontWeight: 800,
              color: '#0F172A',
              margin: 0,
              lineHeight: 1.25,
            }}
          >
            &ldquo;{COMPLETION_NARRATION}&rdquo;
          </h2>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 70, marginTop: 34 }}>
            <SaraCharacter scale={1.05} mood="celebrating" holdingMagnifier />
            <PipRobot scale={1.05} mood="happy" />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

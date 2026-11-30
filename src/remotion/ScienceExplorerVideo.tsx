import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import type { ScienceExplorerCompositionProps } from '../data/configSchema';
import { CHAPTERS, QUESTIONS, SPECIAL_REVISION_ITEMS } from '../data/questionBank';
import { buildTimeline } from '../data/timeline';
import { GardenBackdrop, PipRobot, SaraCharacter } from './components/Characters';
import {
  AnimatedIntro,
  BeanLabelledDiagramScene,
  ChapterTitle,
  CompletionScene,
  MemoryMap,
  NarrationTrack,
  ProgressIndicator,
  QuestionScene,
  SpecialRevisionIntroScene,
  SpecialRevisionScene,
  SubtitleTrack,
  TeachingScene,
} from './components/LessonScenes';
import { BeanJarExperiment } from './components/ScienceVisuals';

export type { ScienceExplorerCompositionProps };

export const ScienceExplorerVideo: React.FC<ScienceExplorerCompositionProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scope = props.scope ?? props.selectedChapter ?? 'all';

  const timeline = useMemo(
    () =>
      buildTimeline(
        {
          narrationSpeed: props.narrationSpeed,
          countdownSeconds: props.countdownSeconds,
        },
        scope,
        fps
      ),
    [props.narrationSpeed, props.countdownSeconds, scope, fps]
  );

  const activeSegment = useMemo(
    () =>
      timeline.segments.find(
        (seg) => frame >= seg.startFrame && frame < seg.startFrame + seg.durationFrames
      ) ?? timeline.segments[timeline.segments.length - 1],
    [timeline.segments, frame]
  );

  const revealFrames = useMemo(
    () =>
      timeline.segments
        .filter((s) => s.kind === 'question' && s.questionTiming)
        .map((s) => s.startFrame + (s.questionTiming?.revealStartOffset ?? 0)),
    [timeline.segments]
  );

  const activeChapter = activeSegment?.chapterId
    ? CHAPTERS.find((c) => c.id === activeSegment.chapterId)
    : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F8FAFC' }}>
      {/* Audio Layer: Background Music + Synchronized Narration + Gentle Reveal Chimes */}
      <NarrationTrack
        audioClips={timeline.audioClips}
        revealFrames={revealFrames}
        config={props}
      />

      {/* Sequential Lesson Scenes */}
      {timeline.segments.map((seg) => {
        const chapter = seg.chapterId ? CHAPTERS.find((c) => c.id === seg.chapterId) : undefined;
        const question = seg.questionId ? QUESTIONS.find((q) => q.id === seg.questionId) : undefined;
        const revItem = seg.revisionId
          ? SPECIAL_REVISION_ITEMS.find((r) => r.id === seg.revisionId)
          : undefined;

        return (
          <Sequence
            key={seg.id}
            from={seg.startFrame}
            durationInFrames={seg.durationFrames}
            name={seg.label}
          >
            {seg.kind === 'intro' && <AnimatedIntro />}
            {seg.kind === 'chapter-title' && chapter && <ChapterTitle chapter={chapter} />}
            {seg.kind === 'teaching' && chapter && <TeachingScene chapter={chapter} />}
            {seg.kind === 'question' && question && chapter && seg.questionTiming && (
              <QuestionScene question={question} chapter={chapter} timing={seg.questionTiming} />
            )}
            {seg.kind === 'chapter-closing-diagram' && <BeanLabelledDiagramScene />}
            {seg.kind === 'revision-intro' && <SpecialRevisionIntroScene />}
            {seg.kind === 'revision-item' && revItem && <SpecialRevisionScene item={revItem} />}
            {seg.kind === 'memory-map' && (
              <MemoryMap branchOffsets={seg.memoryMapBranchOffsets ?? []} />
            )}
            {seg.kind === 'completion' && <CompletionScene />}
          </Sequence>
        );
      })}

      {/* Persistent Subtle Top Progress Indicator */}
      <ProgressIndicator
        label={activeSegment?.label ?? 'Living Things'}
        progress={frame / Math.max(1, timeline.totalFrames)}
        accentColor={activeChapter?.accentColor ?? '#059669'}
      />

      {/* Synchronized Large English Subtitles */}
      <SubtitleTrack subtitles={timeline.subtitles} visible={props.showSubtitles} />
    </AbsoluteFill>
  );
};

/**
 * Branded 1920x1080 Thumbnail Still Composition for Remotion `still` export
 */
export const VideoThumbnailComposition: React.FC = () => {
  return (
    <AbsoluteFill>
      <GardenBackdrop variant="meadow" />
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          height: '100%',
          padding: '74px 96px',
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.85fr',
          gap: 48,
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'Plus Jakarta Sans, sans-serif',
              fontSize: 32,
              fontWeight: 700,
              color: '#047857',
              marginBottom: 16,
            }}
          >
            Grade 1 Science · Unit 1 · 35 Practice Questions
          </div>
          <h1
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 108,
              fontWeight: 800,
              color: '#0F172A',
              margin: 0,
              lineHeight: 1.02,
            }}
          >
            Science Explorer
          </h1>
          <div
            style={{
              fontFamily: 'Outfit, sans-serif',
              fontSize: 50,
              fontWeight: 700,
              color: '#059669',
              marginTop: 18,
              lineHeight: 1.15,
            }}
          >
            The Wonderful World of Living Things
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 38, marginTop: 42 }}>
            <SaraCharacter scale={1.08} mood="happy" holdingMagnifier />
            <PipRobot scale={1.05} mood="happy" />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <BeanJarExperiment mode="jar-only" showLabels fullGrown />
        </div>
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import {Grade5Compositions} from "../grade5/Course";
import { CalculateMetadataFunction, Composition, Still } from 'remotion';
import {
  ChapterId,
  CompositionPropsSchema,
  DEFAULT_VIDEO_CONFIG,
  ScienceExplorerCompositionProps,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from '../data/configSchema';
import { CHAPTERS } from '../data/questionBank';
import { buildTimeline } from '../data/timeline';
import { ScienceExplorerVideo, VideoThumbnailComposition } from './ScienceExplorerVideo';

function computeMetadata(
  scope: ChapterId
): CalculateMetadataFunction<ScienceExplorerCompositionProps> {
  return ({ props }) => {
    const timeline = buildTimeline(
      {
        narrationSpeed: props.narrationSpeed ?? DEFAULT_VIDEO_CONFIG.narrationSpeed,
        countdownSeconds: props.countdownSeconds ?? DEFAULT_VIDEO_CONFIG.countdownSeconds,
      },
      scope,
      VIDEO_FPS
    );
    return {
      durationInFrames: timeline.totalFrames,
      fps: VIDEO_FPS,
      width: VIDEO_WIDTH,
      height: VIDEO_HEIGHT,
    };
  };
}

export const RemotionRoot: React.FC = () => {
  const defaultFullProps: ScienceExplorerCompositionProps = {
    ...DEFAULT_VIDEO_CONFIG,
    scope: 'all',
  };

  return (
    <>
      <Grade5Compositions />
      {/* 1. Complete Full-Length Educational Video (14–18 min Full HD 30fps) */}
      <Composition
        id="ScienceExplorerVideo"
        component={ScienceExplorerVideo}
        schema={CompositionPropsSchema}
        durationInFrames={buildTimeline(DEFAULT_VIDEO_CONFIG, 'all', VIDEO_FPS).totalFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={defaultFullProps}
        calculateMetadata={computeMetadata('all')}
      />

      {/* 2. Individually Renderable Chapter Compositions (Chapters 1–8) */}
      {CHAPTERS.map((ch) => {
        const chProps: ScienceExplorerCompositionProps = {
          ...DEFAULT_VIDEO_CONFIG,
          selectedChapter: ch.id,
          scope: ch.id,
        };
        return (
          <Composition
            key={ch.id}
            id={ch.compositionId}
            component={ScienceExplorerVideo}
            schema={CompositionPropsSchema}
            durationInFrames={buildTimeline(DEFAULT_VIDEO_CONFIG, ch.id, VIDEO_FPS).totalFrames}
            fps={VIDEO_FPS}
            width={VIDEO_WIDTH}
            height={VIDEO_HEIGHT}
            defaultProps={chProps}
            calculateMetadata={computeMetadata(ch.id)}
          />
        );
      })}

      {/* 3. Special Revision Sequence Composition */}
      <Composition
        id="SpecialRevision"
        component={ScienceExplorerVideo}
        schema={CompositionPropsSchema}
        durationInFrames={buildTimeline(DEFAULT_VIDEO_CONFIG, 'revision', VIDEO_FPS).totalFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{
          ...DEFAULT_VIDEO_CONFIG,
          selectedChapter: 'revision',
          scope: 'revision',
        }}
        calculateMetadata={computeMetadata('revision')}
      />

      {/* 4. Final Animated Memory Map & Celebration Composition */}
      <Composition
        id="MemoryMapFinale"
        component={ScienceExplorerVideo}
        schema={CompositionPropsSchema}
        durationInFrames={buildTimeline(DEFAULT_VIDEO_CONFIG, 'memory-map', VIDEO_FPS).totalFrames}
        fps={VIDEO_FPS}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
        defaultProps={{
          ...DEFAULT_VIDEO_CONFIG,
          selectedChapter: 'memory-map',
          scope: 'memory-map',
        }}
        calculateMetadata={computeMetadata('memory-map')}
      />

      {/* 5. Branded 1920x1080 Video Thumbnail Still */}
      <Still
        id="VideoThumbnail"
        component={VideoThumbnailComposition}
        width={VIDEO_WIDTH}
        height={VIDEO_HEIGHT}
      />
    </>
  );
};

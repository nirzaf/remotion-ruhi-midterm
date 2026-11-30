import { z } from 'zod';

export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 30;

export const ChapterIdSchema = z.enum([
  'all',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'ch7',
  'ch8',
  'revision',
  'memory-map',
]);

export type ChapterId = z.infer<typeof ChapterIdSchema>;

export const VideoConfigSchema = z.object({
  narrationSpeed: z.number().min(0.75).max(1.3).default(1.0),
  countdownSeconds: z.number().int().min(8).max(12).default(10),
  musicVolume: z.number().min(0).max(0.4).default(0.12),
  showSubtitles: z.boolean().default(true),
  selectedChapter: ChapterIdSchema.default('all'),
  enableAudio: z.boolean().default(true),
});

export type VideoConfig = z.infer<typeof VideoConfigSchema>;

export const CompositionPropsSchema = VideoConfigSchema.extend({
  scope: ChapterIdSchema.optional(),
});

export type ScienceExplorerCompositionProps = z.infer<typeof CompositionPropsSchema>;

export const DEFAULT_VIDEO_CONFIG: VideoConfig = {
  narrationSpeed: 1.0,
  countdownSeconds: 10,
  musicVolume: 0.12,
  showSubtitles: true,
  selectedChapter: 'all',
  enableAudio: true,
};

export const THUMBNAIL_IMAGE_PATH =
  '/src/assets/images/science_explorer_thumbnail_1796017419627.jpg';

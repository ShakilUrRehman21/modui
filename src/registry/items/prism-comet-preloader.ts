import type { ComponentRegistryItem } from '../types';

export const prismCometPreloaderItem: ComponentRegistryItem = {
  id: 'prism-comet-preloader',
  slug: 'prism-comet-preloader',
  name: 'Prism Comet Preloader',
  description:
    'Cinematic WebGL shader preloader that continuously morphs a single iridescent fractal-noise curtain into a polar ring, sphere flame, and tilted comet before igniting into a 3D star-shaped portal reveal.',
  category: 'Preloaders',
  tags: [
    'preloader',
    'webgl',
    'shader',
    'glsl',
    'comet',
    'portal',
    'zero-deps',
  ],
  status: 'published',
  publishedAt: '2027-01-01',
  updatedAt: '2027-01-01',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/prism-comet-preloader/InteractivePrismCometPreloader.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/prism-comet-preloader/InteractivePrismCometPreloader.tsx',
  installSnippet: `// Copy the folder src/components/ui/prism-comet-preloader/ (zero external dependencies):
import { InteractivePrismCometPreloader } from '@/components/ui/prism-comet-preloader';`,
  codeSnippet: `import React from 'react';
import { InteractivePrismCometPreloader } from '@/components/ui/prism-comet-preloader';

export function LaunchGate() {
  return (
    <InteractivePrismCometPreloader
      word="ModUI"
      caption="Interactive Motion Primitives"
      height="540px"
      grid
      hud
      grain
      intensity={1.05}
      speed={1}
      loop
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'word',
      type: 'string',
      defaultValue: "'ModUI'",
      description: 'Uppercase display wordmark revealed letter-by-letter beneath the star portal.',
    },
    {
      name: 'caption',
      type: 'string',
      defaultValue: "'Interactive Motion Primitives'",
      description: 'Secondary monospace subtitle under the wordmark.',
    },
    {
      name: 'palette',
      type: 'Partial<PrismCometColorPalette>',
      defaultValue: 'Prism default',
      description: 'Hex overrides for background, deep, mid, hot, edge, and accent tones.',
    },
    {
      name: 'loop',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Runs continuously as a showcase loop with a white flash reset instead of revealing children.',
    },
    {
      name: 'progress',
      type: 'number',
      defaultValue: 'undefined',
      description: 'External load progress (0–100). Omit to use the built-in staged load curve.',
    },
    {
      name: 'durationMs',
      type: 'number',
      defaultValue: '6400',
      description: 'Simulated load duration in milliseconds when progress is uncontrolled.',
    },
    {
      name: 'intensity',
      type: 'number',
      defaultValue: '1.05',
      description: 'Shader exposure gain between 0.4 and 2.0.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Animation flow speed multiplier (0 freezes turbulence while load still advances).',
    },
    {
      name: 'quality',
      type: 'number',
      defaultValue: '0.65',
      description: 'Internal WebGL render scale factor (0.35–1.0).',
    },
    {
      name: 'grid',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the radial-masked compositing grid during the loading phase.',
    },
    {
      name: 'hud',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Shows the tabular percentage counter, stage label, and 4-segment progress bar.',
    },
    {
      name: 'grain',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Applies subtle film grain dithering in the fragment shader.',
    },
  ],
  accessibilityNotes: [
    'Interactive button surface supports click, Enter, and Space to rush loading or enter/replay the portal.',
    'Announces pass labels and load percentage via an aria-live="polite" screen-reader region.',
    'Gracefully falls back to a luminous CSS/SVG 4-point star when WebGL is unavailable or context is lost.',
    'Honors prefers-reduced-motion by damping flow speed and transition durations.',
  ],
  features: [
    'Single continuous WebGL coordinate rig morphing curtain -> polar ring -> sphere flame -> comet -> 3D star portal',
    'Periodic tiling FBM aurora ribbons with chromatic fringes, optical top flare, sparks, and speed streaks',
    'Iridescent star-shaped portal membrane with thin-film bands, radial rays, pointer tilt, and aperture zoom reveal',
    'Staggered blur-to-sharp wordmark reveal, cinema letterbox bars, and 4-segment tabular HUD',
    'Zero external dependencies with clean WebGL context-loss recovery and imperative replay() handle',
  ],
};

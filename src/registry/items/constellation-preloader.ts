import type { ComponentRegistryItem } from '../types';

export const constellationPreloaderItem: ComponentRegistryItem = {
  id: 'constellation-preloader',
  slug: 'constellation-preloader',
  name: 'Constellation Preloader',
  description:
    'Fullscreen geometric SVG preloader with zero external dependencies: one dot bursts into a ring, weaves a single-thread star, blooms into a rotating sunburst, folds back, and opens via radial mask, clip-path collapse, or fade.',
  category: 'Preloaders',
  tags: [
    'preloader',
    'loader',
    'svg',
    'zero-deps',
    'constellation',
    'geometry',
    'reveal',
  ],
  status: 'published',
  publishedAt: '2026-12-31',
  updatedAt: '2026-12-31',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/constellation-preloader/ConstellationPreloader.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/constellation-preloader/ConstellationPreloader.tsx',
  installSnippet: `// 1. Copy ConstellationPreloader.tsx into your project (zero external dependencies):
import { ConstellationPreloader } from '@/components/ui/constellation-preloader';`,
  codeSnippet: `import React from 'react';
import { ConstellationPreloader } from '@/components/ui/constellation-preloader';

export function AppEntry() {
  return (
    <ConstellationPreloader
      dots={12}
      stepDuration={1.2}
      size={220}
      exitStyle="expand"
      exitDuration={0.9}
      fullscreen
      lockScroll
      showOncePerSession
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'dots',
      type: 'number',
      defaultValue: '12',
      description: 'Number of dots on the outer ring (clamped between 8 and 16).',
    },
    {
      name: 'stepDuration',
      type: 'number',
      defaultValue: '1.2',
      description: 'Seconds each geometric phase holds before transitioning.',
    },
    {
      name: 'size',
      type: 'number',
      defaultValue: '220',
      description: 'Maximum figure size in pixels (capped by 50cqmin on compact viewports).',
    },
    {
      name: 'color',
      type: 'string',
      defaultValue: "'#FFFFFF'",
      description: 'Stroke and fill color for dots, ripples, star chords, and spokes.',
    },
    {
      name: 'backgroundColor',
      type: 'string',
      defaultValue: "'#000000'",
      description: 'Overlay background fill color.',
    },
    {
      name: 'lineOpacity',
      type: 'number',
      defaultValue: '0.8',
      description: 'Opacity of hairline non-scaling SVG connector lines (0–1).',
    },
    {
      name: 'exitStyle',
      type: "'expand' | 'collapse' | 'fade'",
      defaultValue: "'expand'",
      description: 'Reveal exit style: radial mask hole expansion, clip-path collapse, or fade.',
    },
    {
      name: 'exitDuration',
      type: 'number',
      defaultValue: '0.9',
      description: 'Duration in seconds of the exit reveal transition.',
    },
    {
      name: 'fullscreen',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Covers the entire viewport (fixed) or fills the nearest positioned container.',
    },
    {
      name: 'lockScroll',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Locks document scroll while visible in fullscreen mode.',
    },
    {
      name: 'showOncePerSession',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Persists completion in sessionStorage to run only once per browser session.',
    },
    {
      name: 'onComplete',
      type: '() => void',
      defaultValue: 'undefined',
      description: 'Callback invoked once the exit reveal completes or is skipped.',
    },
  ],
  accessibilityNotes: [
    'Exposes role="status", aria-live="polite", aria-label="Loading", and aria-busy while active.',
    'Reads prefers-reduced-motion via useSyncExternalStore for hydration-safe fade-only transitions.',
    'Pauses mid-sequence with IntersectionObserver when scrolled offscreen and resumes cleanly.',
  ],
  features: [
    '7-phase geometric SVG sequence: dot ripple, staggered ring burst, coprime single-thread star, rotating sunburst, fold-back, and reveal',
    'Three exit transitions: radial mask expansion from the center dot, clip-path circle collapse, and fade',
    'Hydration-safe useSyncExternalStore reduced-motion handling and rounded polar coordinates',
    'Non-scaling hairline strokes inside a responsive 240-unit viewBox sized with 50cqmin',
    'Imperative replay() handle, optional sessionStorage once-per-session gating, and scroll lock',
  ],
};

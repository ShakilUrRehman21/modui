import type { ComponentRegistryItem } from '../types';

export const splitMonogramPreloaderItem: ComponentRegistryItem = {
  id: 'split-monogram-preloader',
  slug: 'split-monogram-preloader',
  name: 'Interactive Split Monogram Preloader',
  description:
    'Editorial split-wordmark page preloader featuring a glowing horizontal seam progress bar, tabular percentage counter, smooth dual-half curtain parting, and optional Web Audio unlock chime.',
  category: 'Preloaders',
  tags: [
    'preloader',
    'loader',
    'transition',
    'wordmark',
    'split',
    'reveal',
    'intro',
  ],
  status: 'published',
  publishedAt: '2026-12-30',
  updatedAt: '2026-12-30',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/split-monogram-preloader/InteractiveSplitMonogramPreloader.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/split-monogram-preloader/InteractiveSplitMonogramPreloader.tsx',
  installSnippet: `// 1. Copy InteractiveSplitMonogramPreloader.tsx and InteractiveSplitMonogramPreloader.css into your project:
import { InteractiveSplitMonogramPreloader } from '@/components/ui/split-monogram-preloader';`,
  codeSnippet: `import React from 'react';
import { InteractiveSplitMonogramPreloader } from '@/components/ui/split-monogram-preloader';

export function AppEntry() {
  return (
    <InteractiveSplitMonogramPreloader
      wordmark="MODUI"
      statusLabel="Initializing"
      duration={1550}
      fullscreen
      soundEnabled
    >
      <main>Your hero content</main>
    </InteractiveSplitMonogramPreloader>
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'wordmark',
      type: 'string',
      defaultValue: "'MODUI'",
      description: 'Display brand wordmark or monogram sliced along the horizontal seam.',
    },
    {
      name: 'statusLabel',
      type: 'string',
      defaultValue: "'Initializing'",
      description: 'Uppercase micro-label displayed alongside the percentage counter.',
    },
    {
      name: 'duration',
      type: 'number',
      defaultValue: '1550',
      description: 'Progress duration in milliseconds before the curtain splits open.',
    },
    {
      name: 'variant',
      type: "'obsidian' | 'porcelain'",
      defaultValue: "'obsidian'",
      description: 'Theme surface palette for the split panels, wordmark, and seam glow.',
    },
    {
      name: 'fullscreen',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Fixes the preloader over the entire viewport (z-index: 9999).',
    },
    {
      name: 'showCounter',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Toggles the tabular percentage counter beneath the wordmark.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Plays a soft Web Audio sine chime when the split parts open.',
    },
    {
      name: 'onComplete',
      type: '() => void',
      defaultValue: 'undefined',
      description: 'Callback invoked once the exit transition finishes.',
    },
  ],
  accessibilityNotes: [
    'Veil exposes role="status", aria-live="polite", and an explicit aria-label with the live percentage.',
    'Sets aria-hidden="true" and pointer-events: none once open so the underlying hero is immediately interactive.',
    'Respects prefers-reduced-motion by jumping cleanly to 100% and using a fast fade/part transition.',
  ],
  features: [
    'Zero external runtime dependencies — pure React 19 and CSS custom properties',
    'Precision top/bottom clipped wordmark split along a luminous gradient seam',
    'Imperative replay() ref handle for testing and interactive demos',
    'Built-in Obsidian and Porcelain surface palettes',
    'Optional native Web Audio API unlock chime on reveal',
  ],
};

import type { ComponentRegistryItem } from '../types';

export const curvedCurtainPreloaderItem: ComponentRegistryItem = {
  id: 'curved-curtain-preloader',
  slug: 'curved-curtain-preloader',
  name: 'Interactive Curved Curtain Preloader',
  description:
    'Awwwards & Skiper UI inspired page-entry preloader cycling through multilingual greeting words before lifting an SVG Bezier curved curtain to unveil your landing page.',
  category: 'Typography & Motion',
  tags: [
    'preloader',
    'curtain',
    'loading',
    'entry',
    'svg',
    'transition',
    'landing-page',
  ],
  status: 'published',
  publishedAt: '2026-12-20',
  updatedAt: '2026-12-20',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/curved-curtain-preloader/InteractiveCurvedCurtainPreloader.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/curved-curtain-preloader/InteractiveCurvedCurtainPreloader.tsx',
  installSnippet: `// 1. Copy InteractiveCurvedCurtainPreloader.tsx and InteractiveCurvedCurtainPreloader.css into your project:
import { InteractiveCurvedCurtainPreloader } from '@/components/ui/curved-curtain-preloader';`,
  codeSnippet: `import React from 'react';
import { InteractiveCurvedCurtainPreloader } from '@/components/ui/curved-curtain-preloader';

export function AppEntry() {
  return (
    <InteractiveCurvedCurtainPreloader
      fullscreen
      words={['Hello', 'Bonjour', 'Ciao', 'こんにちは', 'ModUI']}
      variant="obsidian-curtain"
    >
      <main>Your Landing Page</main>
    </InteractiveCurvedCurtainPreloader>
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'obsidian-curtain' | 'cobalt-curtain' | 'emerald-curtain' | 'porcelain-curtain'",
      defaultValue: "'obsidian-curtain'",
      description: 'Color theme for the curtain overlay and revealed stage.',
    },
    {
      name: 'words',
      type: 'string[]',
      defaultValue: "['Hello', 'Bonjour', 'Ciao', 'こんにちは', 'ModUI']",
      description: 'Sequence of words cycled before the curtain lifts.',
    },
    {
      name: 'fullscreen',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Renders as a fixed full-viewport page-entry overlay.',
    },
    {
      name: 'wordIntervalMs',
      type: 'number',
      defaultValue: '190',
      description: 'Milliseconds between each word transition.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Plays a subtle Web Audio chime when the curtain lifts.',
    },
  ],
  features: [
    'Multilingual greeting word sequence with crisp slide-in cadence',
    'Smooth SVG quadratic Bezier curved curtain exit transition',
    'Supports fullscreen fixed overlay or embedded preview container',
    'Imperative replay() handle and prefers-reduced-motion support',
  ],
  accessibilityNotes: [
    'Uses role="status" and aria-live="polite" on the loading curtain.',
    'Respects prefers-reduced-motion by skipping directly to revealed content.',
  ],
};

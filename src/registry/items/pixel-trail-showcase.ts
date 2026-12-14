import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/pixel-trail-showcase/InteractivePixelTrailShowcase.tsx?raw';
import rawCssCode from '../../components/ui/pixel-trail-showcase/InteractivePixelTrailShowcase.css?raw';

export const pixelTrailShowcaseItem: ComponentRegistryItem = {
  id: 'pixel-trail-showcase',
  slug: 'pixel-trail-showcase',
  name: 'Interactive Pixel Trail Showcase',
  description:
    'HiDPI HTML5 Canvas pixel-grid showcase where pointer movement ignites decaying square, rounded, or circular pixel trails with click bursts and Web Audio chimes.',
  category: '3D & Interactive Showcase',
  tags: [
    'canvas',
    'pixel-trail',
    'cursor',
    'showcase',
    'hero',
    'grid',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-14',
  updatedAt: '2026-12-14',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/pixel-trail-showcase/InteractivePixelTrailShowcase.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/pixel-trail-showcase/InteractivePixelTrailShowcase.tsx',
  installSnippet: `// 1. Copy InteractivePixelTrailShowcase.tsx and InteractivePixelTrailShowcase.css into your project:
import { InteractivePixelTrailShowcase } from '@/components/ui/pixel-trail-showcase';`,
  codeSnippet: `import React from 'react';
import { InteractivePixelTrailShowcase } from '@/components/ui/pixel-trail-showcase';

export function HeroPixelTrail() {
  return (
    <InteractivePixelTrailShowcase
      variant="cobalt-pixel"
      shape="rounded"
      pixelSize={24}
      fadeDuration={680}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-pixel' | 'emerald-matrix' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-pixel'",
      description: 'Color palette for illuminated pixel cells and backdrop.',
    },
    {
      name: 'shape',
      type: "'square' | 'rounded' | 'circle'",
      defaultValue: "'rounded'",
      description: 'Cell geometry drawn along the pointer trail.',
    },
    {
      name: 'pixelSize',
      type: 'number',
      defaultValue: '24',
      description: 'Pixel cell size in pixels (defaults to 16 in compact mode).',
    },
    {
      name: 'fadeDuration',
      type: 'number',
      defaultValue: '680',
      description: 'Trail decay time in milliseconds.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized chime on click burst.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing with ambient idle trail for Explorer previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a center pixel burst.',
    'Respects prefers-reduced-motion by disabling continuous animation loops.',
  ],
  features: [
    'HiDPI HTML5 Canvas pixel-grid trail with ResizeObserver',
    'Three cell shapes: Rounded, Square, and Circle',
    'Click and keyboard-triggered radial pixel bursts',
    'Imperative handle: triggerBurst(x, y) and reset()',
    'Native Web Audio API triangle-oscillator chime',
  ],
};

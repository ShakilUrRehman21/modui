import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/unfold-showcase-3d/Interactive3DUnfoldShowcase.tsx?raw';
import rawCssCode from '../../components/ui/unfold-showcase-3d/Interactive3DUnfoldShowcase.css?raw';

export const unfoldShowcase3dItem: ComponentRegistryItem = {
  id: 'unfold-showcase-3d',
  slug: 'unfold-showcase-3d',
  name: 'Interactive 3D Unfold Showcase',
  description:
    'Isometric 3D product showcase console that smoothly unfolds from pitched perspective to flat head-on view on scroll, pointer scrub, click, or keyboard navigation.',
  category: '3D & Interactive Showcase',
  tags: [
    '3d',
    'perspective',
    'unfold',
    'scroll',
    'showcase',
    'telemetry',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-09',
  updatedAt: '2026-12-09',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/unfold-showcase-3d/Interactive3DUnfoldShowcase.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/unfold-showcase-3d/Interactive3DUnfoldShowcase.tsx',
  installSnippet: `// 1. Copy Interactive3DUnfoldShowcase.tsx and Interactive3DUnfoldShowcase.css into your project:
import { Interactive3DUnfoldShowcase } from '@/components/ui/unfold-showcase-3d';`,
  codeSnippet: `import React from 'react';
import { Interactive3DUnfoldShowcase } from '@/components/ui/unfold-showcase-3d';

export function ProductHeroConsole() {
  return (
    <Interactive3DUnfoldShowcase
      variant="cobalt-console"
      maxPitch={24}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-console' | 'emerald-matrix' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-console'",
      description: 'Color theme for the console frame, accents, and metrics.',
    },
    {
      name: 'maxPitch',
      type: 'number',
      defaultValue: '24',
      description: 'Maximum 3D X-axis pitch angle in degrees when folded.',
    },
    {
      name: 'title',
      type: 'string',
      defaultValue: "'MODUI · TELEMETRY CONSOLE'",
      description: 'Header label displayed inside the console frame.',
    },
    {
      name: 'statusText',
      type: 'string',
      defaultValue: "'ONLINE'",
      description: 'Right-aligned status badge inside the console header.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio detent chime when toggling fold/unfold.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, Arrow keys for step scrub, and Enter/Space to toggle.',
    'Respects prefers-reduced-motion by rendering flat without 3D perspective transforms.',
  ],
  features: [
    'Spring-damped 60fps requestAnimationFrame pitch and scale interpolation',
    'Wheel scroll, vertical pointer scrub, and click-to-toggle support',
    'Optional custom children slot with built-in 3-tile telemetry fallback',
    'Imperative handle: unfold(), fold(), and toggle()',
    'Native Web Audio API triangle-oscillator detent feedback',
  ],
};

import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/magnetic-vector-grid/InteractiveMagneticVectorGrid.tsx?raw';
import rawCssCode from '../../components/ui/magnetic-vector-grid/InteractiveMagneticVectorGrid.css?raw';

export const magneticVectorGridItem: ComponentRegistryItem = {
  id: 'magnetic-vector-grid',
  slug: 'magnetic-vector-grid',
  name: 'Interactive Magnetic Vector Grid',
  description:
    'Cursor-tracking HTML5 Canvas vector matrix with shortest-angle interpolation, ambient idle wave, and click-triggered radial shockwaves.',
  category: '3D & Interactive Showcase',
  tags: [
    'canvas',
    'magnetic',
    'vector-field',
    'interactive-background',
    'hero',
    'shockwave',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-05',
  updatedAt: '2026-12-05',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/magnetic-vector-grid/InteractiveMagneticVectorGrid.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/magnetic-vector-grid/InteractiveMagneticVectorGrid.tsx',
  installSnippet: `// 1. Copy InteractiveMagneticVectorGrid.tsx and InteractiveMagneticVectorGrid.css into your project:
import { InteractiveMagneticVectorGrid } from '@/components/ui/magnetic-vector-grid';`,
  codeSnippet: `import React from 'react';
import { InteractiveMagneticVectorGrid } from '@/components/ui/magnetic-vector-grid';

export function HeroVectorBackground() {
  return (
    <InteractiveMagneticVectorGrid
      variant="cobalt-field"
      cellSize={30}
      magneticRadius={220}
      idleWave
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-field' | 'emerald-pulse' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-field'",
      description: 'Color palette for the vector needles and shockwaves.',
    },
    {
      name: 'cellSize',
      type: 'number',
      defaultValue: '30',
      description: 'Spacing in pixels between neighboring vectors.',
    },
    {
      name: 'magneticRadius',
      type: 'number',
      defaultValue: '220',
      description: 'Influence radius around the pointer in pixels.',
    },
    {
      name: 'idleWave',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable subtle ambient wave motion when pointer is away.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized pulse chime on click.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing for grid cards and previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible via Enter/Space to trigger a center shockwave with role="region" and tabIndex={0}.',
    'Respects prefers-reduced-motion by disabling continuous requestAnimationFrame oscillation.',
  ],
  features: [
    '60fps HiDPI HTML5 Canvas vector matrix with ResizeObserver',
    'Shortest-angle lerp interpolation for smooth cursor tracking',
    'Click and keyboard-triggered radial shockwave rings',
    'Imperative handle: triggerPulse(x, y) and reset()',
    'Native Web Audio API sine-harmonic pulse chime',
  ],
};

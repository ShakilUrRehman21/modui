import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/ripple-tile-grid/InteractiveRippleTileGrid.tsx?raw';
import rawCssCode from '../../components/ui/ripple-tile-grid/InteractiveRippleTileGrid.css?raw';

export const rippleTileGridItem: ComponentRegistryItem = {
  id: 'ripple-tile-grid',
  slug: 'ripple-tile-grid',
  name: 'Interactive Ripple Tile Grid',
  description:
    'Tactile micro-tile mosaic background with trailing hover luminescence, click-triggered Manhattan diamond shockwaves, and synthesized Web Audio chimes.',
  category: '3D & Interactive Showcase',
  tags: [
    'grid',
    'tiles',
    'ripple',
    'shockwave',
    'interactive-background',
    'hero',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-06',
  updatedAt: '2026-12-06',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/ripple-tile-grid/InteractiveRippleTileGrid.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/ripple-tile-grid/InteractiveRippleTileGrid.tsx',
  installSnippet: `// 1. Copy InteractiveRippleTileGrid.tsx and InteractiveRippleTileGrid.css into your project:
import { InteractiveRippleTileGrid } from '@/components/ui/ripple-tile-grid';`,
  codeSnippet: `import React from 'react';
import { InteractiveRippleTileGrid } from '@/components/ui/ripple-tile-grid';

export function HeroTileBackdrop() {
  return (
    <InteractiveRippleTileGrid
      variant="cobalt-grid"
      rows={8}
      cols={16}
      waveSpeed={32}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-grid' | 'emerald-matrix' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-grid'",
      description: 'Color palette for hover trails and diamond shockwaves.',
    },
    {
      name: 'rows',
      type: 'number',
      defaultValue: '8',
      description: 'Number of tile rows (defaults to 5 in compact mode).',
    },
    {
      name: 'cols',
      type: 'number',
      defaultValue: '16',
      description: 'Number of tile columns (defaults to 10 in compact mode).',
    },
    {
      name: 'waveSpeed',
      type: 'number',
      defaultValue: '32',
      description: 'Propagation delay in milliseconds per Manhattan distance ring.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized chime on shockwave trigger.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing for card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible via Enter/Space to trigger a center diamond wave with role="region" and tabIndex={0}.',
    'Respects prefers-reduced-motion by disabling staggered wave propagation and CSS transitions.',
  ],
  features: [
    'Smooth trailing luminescence on pointer hover',
    'Click-triggered Manhattan-distance diamond shockwave propagation',
    'Configurable grid density, wave speed, and four theme variants',
    'Imperative handle: triggerWave(row, col) and reset()',
    'Native Web Audio API crystalline ripple chime',
  ],
};

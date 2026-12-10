import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/constellation-canvas/InteractiveConstellationCanvas.tsx?raw';
import rawCssCode from '../../components/ui/constellation-canvas/InteractiveConstellationCanvas.css?raw';

export const constellationCanvasItem: ComponentRegistryItem = {
  id: 'constellation-canvas',
  slug: 'constellation-canvas',
  name: 'Interactive Constellation Canvas',
  description:
    '60fps HiDPI HTML5 Canvas geometric node constellation with distance-faded filaments, cursor-linked magnetic webs, and click-spawned node bursts.',
  category: '3D & Interactive Showcase',
  tags: [
    'canvas',
    'constellation',
    'particles',
    'mesh',
    'hero',
    'background',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-10',
  updatedAt: '2026-12-10',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/constellation-canvas/InteractiveConstellationCanvas.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/constellation-canvas/InteractiveConstellationCanvas.tsx',
  installSnippet: `// 1. Copy InteractiveConstellationCanvas.tsx and InteractiveConstellationCanvas.css into your project:
import { InteractiveConstellationCanvas } from '@/components/ui/constellation-canvas';`,
  codeSnippet: `import React from 'react';
import { InteractiveConstellationCanvas } from '@/components/ui/constellation-canvas';

export function ConstellationHero() {
  return (
    <InteractiveConstellationCanvas
      variant="cobalt-mesh"
      nodeCount={34}
      linkDistance={115}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-mesh' | 'emerald-mesh' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-mesh'",
      description: 'Color palette for nodes, filaments, and pointer links.',
    },
    {
      name: 'nodeCount',
      type: 'number',
      defaultValue: '34',
      description: 'Initial number of drifting nodes (defaults to 20 in compact mode).',
    },
    {
      name: 'linkDistance',
      type: 'number',
      defaultValue: '115',
      description: 'Maximum pixel distance for drawing inter-node filaments.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized chime when spawning node bursts.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a center node burst.',
    'Respects prefers-reduced-motion by rendering a static constellation without continuous rAF motion.',
  ],
  features: [
    '60fps HiDPI HTML5 Canvas constellation with ResizeObserver',
    'Distance-attenuated inter-node and pointer-attached filaments',
    'Click and keyboard-triggered radial node burst spawning',
    'Imperative handle: spawnBurst(x, y) and reset()',
    'Native Web Audio API sine-sweep burst chime',
  ],
};

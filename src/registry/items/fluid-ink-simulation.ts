import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/fluid-ink-simulation/InteractiveFluidInkSimulation.tsx?raw';
import rawCssCode from '../../components/ui/fluid-ink-simulation/InteractiveFluidInkSimulation.css?raw';

export const fluidInkSimulationItem: ComponentRegistryItem = {
  id: 'fluid-ink-simulation',
  slug: 'fluid-ink-simulation',
  name: 'Interactive Fluid Ink Simulation',
  description:
    'Translucent velocity-driven fluid ink wisps injected along your pointer path with swirling radial diffusion, configurable airy density, and click-triggered color bursts.',
  category: '3D & Interactive Showcase',
  tags: [
    'canvas',
    'fluid',
    'ink',
    'splash',
    'interactive-background',
    'hero',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-12',
  updatedAt: '2026-12-12',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/fluid-ink-simulation/InteractiveFluidInkSimulation.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/fluid-ink-simulation/InteractiveFluidInkSimulation.tsx',
  installSnippet: `// 1. Copy InteractiveFluidInkSimulation.tsx and InteractiveFluidInkSimulation.css into your project:
import { InteractiveFluidInkSimulation } from '@/components/ui/fluid-ink-simulation';`,
  codeSnippet: `import React from 'react';
import { InteractiveFluidInkSimulation } from '@/components/ui/fluid-ink-simulation';

export function HeroFluidInk() {
  return (
    <InteractiveFluidInkSimulation
      variant="cobalt-mist"
      density="airy-light"
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-mist' | 'emerald-aurora' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-mist'",
      description: 'Color palette for ink wisps and background blending.',
    },
    {
      name: 'density',
      type: "'airy-light' | 'balanced' | 'dense'",
      defaultValue: "'airy-light'",
      description: 'Plume spawn rate, opacity, and fade decay profile.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized chime on radial ink bursts.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing with subtle idle wisp for Explorer previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a center radial burst.',
    'Respects prefers-reduced-motion by disabling continuous requestAnimationFrame updates.',
  ],
  features: [
    'HiDPI HTML5 Canvas velocity-injected swirling ink plumes',
    'Airy-light default density preserves foreground text legibility',
    'Click and keyboard-triggered radial plume bursts',
    'Imperative handle: triggerBurst(x, y) and reset()',
    'Native Web Audio API sine-sweep burst chime',
  ],
};

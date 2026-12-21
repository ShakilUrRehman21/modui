import type { ComponentRegistryItem } from '../types';

export const webglFaultyTerminalItem: ComponentRegistryItem = {
  id: 'webgl-faulty-terminal',
  slug: 'webgl-faulty-terminal',
  name: 'Interactive WebGL Faulty Terminal',
  description:
    'Three.js GLSL curved CRT phosphor matrix hero section with calm drifting glyph streams, scanlines, pointer phosphor trail, and click-triggered RGB glitch bursts.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'terminal',
    'crt',
    'phosphor',
    'glitch',
    'webgl',
    'glsl',
    'developer-tools',
  ],
  status: 'published',
  publishedAt: '2026-12-21',
  updatedAt: '2026-12-21',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-faulty-terminal/InteractiveWebGLFaultyTerminal.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-faulty-terminal/InteractiveWebGLFaultyTerminal.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLFaultyTerminal.tsx and InteractiveWebGLFaultyTerminal.css into your project:
import { InteractiveWebGLFaultyTerminal } from '@/components/ui/webgl-faulty-terminal';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLFaultyTerminal } from '@/components/ui/webgl-faulty-terminal';

export function DevHero() {
  return (
    <InteractiveWebGLFaultyTerminal
      variant="phosphor-emerald"
      speed={0.45}
      kicker="GPU CRT Phosphor Matrix"
      headline="Built for developer infrastructure"
      ctaLabel="Read Docs →"
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'phosphor-emerald' | 'cobalt-crt' | 'amber-terminal' | 'porcelain-crt'",
      defaultValue: "'phosphor-emerald'",
      description: 'Color theme for CRT phosphor matrix and hero typography.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '0.45',
      description: 'Animation speed multiplier (tuned for calm phosphor drift).',
    },
    {
      name: 'scanlineIntensity',
      type: 'number',
      defaultValue: '0.85',
      description: 'CRT horizontal scanline contrast (0 to 1).',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'GPU CRT Phosphor Matrix'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Built for developer infrastructure'",
      description: 'Primary hero headline.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      defaultValue: "'Read Docs →'",
      description: 'Primary hero call-to-action button text.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio static pulse on click glitch burst.',
    },
  ],
  features: [
    'Curved CRT barrel distortion with calm drifting phosphor glyph streams',
    'Pointer-tracked phosphor illumination trail and click RGB glitch burst',
    'Four phosphor presets including Porcelain CRT light mode',
    'Auto-pauses offscreen and respects prefers-reduced-motion',
  ],
  accessibilityNotes: [
    'Uses role="button" on the interactive WebGL stage (Enter or Space triggers glitch).',
    'Avoids innerHTML on React-managed stage element and detaches renderer cleanly.',
  ],
};

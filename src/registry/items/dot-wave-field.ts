import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/dot-wave-field/Interactive3DDotWaveField.tsx?raw';
import rawCssCode from '../../components/ui/dot-wave-field/Interactive3DDotWaveField.css?raw';

export const dotWaveFieldItem: ComponentRegistryItem = {
  id: 'dot-wave-field',
  slug: 'dot-wave-field',
  name: 'Interactive 3D Dot Wave Field',
  description:
    '3D perspective undulating ocean of depth-scaled rings, dots, diamonds, or crosses with spring-damped pointer swell, click sonar ripples, and Web Audio chimes.',
  category: '3D & Interactive Showcase',
  tags: [
    'canvas',
    '3d-wave',
    'rings',
    'dots',
    'sonar',
    'hero',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-13',
  updatedAt: '2026-12-13',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/dot-wave-field/Interactive3DDotWaveField.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/dot-wave-field/Interactive3DDotWaveField.tsx',
  installSnippet: `// 1. Copy Interactive3DDotWaveField.tsx and Interactive3DDotWaveField.css into your project:
import { Interactive3DDotWaveField } from '@/components/ui/dot-wave-field';`,
  codeSnippet: `import React from 'react';
import { Interactive3DDotWaveField } from '@/components/ui/dot-wave-field';

export function HarmonicWaveHero() {
  return (
    <Interactive3DDotWaveField
      variant="cobalt-tide"
      shape="ring"
      speed={0.022}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-tide' | 'emerald-lagoon' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-tide'",
      description: 'Color palette for wave nodes and sonar ripples.',
    },
    {
      name: 'shape',
      type: "'ring' | 'dot' | 'diamond' | 'cross'",
      defaultValue: "'ring'",
      description: 'Node geometry rendered across the 3D wave grid.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '0.022',
      description: 'Wave phase increment per frame (0.022 gentle drift default).',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized sonar chime on click.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a center sonar pulse.',
    'Respects prefers-reduced-motion by pausing continuous wave animation.',
  ],
  features: [
    '3D perspective undulating ocean with depth-scaled nodes',
    'Four geometric variations: Ring (default), Dot, Diamond, and Cross',
    'Spring-damped pointer elevation swell and click sonar rings',
    'Imperative handle: triggerSonar(x, y) and reset()',
    'Native Web Audio API sine-sweep sonar chime',
  ],
};

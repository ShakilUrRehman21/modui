import type { ComponentRegistryItem } from '../types';

export const silkRibbonsItem: ComponentRegistryItem = {
  id: 'silk-ribbons',
  slug: 'silk-ribbons',
  name: 'Interactive Silk Ribbons',
  description:
    'Velocity-reactive calligraphic silk ribbon trail with spring-damped multi-strand physics, speed-driven width swelling, specular spine highlights, tapered linear gradients, and zero WebGL dependencies.',
  category: '3D & Interactive Showcase',
  tags: [
    'ribbons',
    'silk',
    'cursor',
    'trail',
    'canvas',
    'spring',
    'calligraphy',
  ],
  status: 'published',
  publishedAt: '2026-12-28',
  updatedAt: '2026-12-28',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/silk-ribbons/InteractiveSilkRibbons.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/silk-ribbons/InteractiveSilkRibbons.tsx',
  installSnippet: `// 1. Copy InteractiveSilkRibbons.tsx and InteractiveSilkRibbons.css into your project:
import { InteractiveSilkRibbons } from '@/components/ui/silk-ribbons';`,
  codeSnippet: `import React from 'react';
import { InteractiveSilkRibbons } from '@/components/ui/silk-ribbons';

export function SilkShowcase() {
  return (
    <div style={{ width: '100%', height: '420px' }}>
      <InteractiveSilkRibbons
        thickness={28}
        spread={11}
        stiffness={0.55}
        bounce={0.5}
        speedInfluence={0.95}
        wave={0.45}
        specular
        autoPlay
      />
    </div>
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'colors',
      type: 'string[]',
      defaultValue: 'DEFAULT_SILK_RIBBONS_DARK',
      description: 'Strand hex colors ordered from front to back.',
    },
    {
      name: 'variant',
      type: "'obsidian' | 'porcelain'",
      defaultValue: "'obsidian'",
      description: 'Surface theme palette for the stage, dot matrix, and specular ridge.',
    },
    {
      name: 'thickness',
      type: 'number',
      defaultValue: '28',
      description: 'Maximum base width of the leading strand in CSS pixels.',
    },
    {
      name: 'segments',
      type: 'number',
      defaultValue: '38',
      description: 'Number of spring-interpolated nodes per ribbon strand.',
    },
    {
      name: 'spread',
      type: 'number',
      defaultValue: '11',
      description: 'Orbit spread radius separating adjacent strand heads.',
    },
    {
      name: 'stiffness',
      type: 'number',
      defaultValue: '0.55',
      description: 'How tightly the strands chase the pointer (0–1).',
    },
    {
      name: 'bounce',
      type: 'number',
      defaultValue: '0.5',
      description: 'Momentum and overshoot decay (0–1).',
    },
    {
      name: 'speedInfluence',
      type: 'number',
      defaultValue: '0.95',
      description: 'How strongly cursor velocity swells the ribbon width.',
    },
    {
      name: 'wave',
      type: 'number',
      defaultValue: '0.45',
      description: 'Vertical harmonic wave ripple traveling down each strand.',
    },
    {
      name: 'specular',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Renders the crisp translucent spine highlight along each ribbon.',
    },
    {
      name: 'showGrid',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Displays a subtle atmospheric dot matrix beneath the ribbons when enabled.',
    },
    {
      name: 'autoPlay',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Flies a smooth idle figure-8 path when the cursor is inactive.',
    },
  ],
  accessibilityNotes: [
    'Canvas is marked aria-hidden inside a container with role="img" and a descriptive aria-label.',
    'Respects prefers-reduced-motion by disabling idle figure-8 flight and continuous wave drift.',
    'Automatically pauses animation when off-screen via IntersectionObserver or when the browser tab is hidden.',
  ],
  features: [
    '100% original pure Canvas 2D implementation — zero WebGL or OGL runtime dependencies',
    'Velocity-reactive calligraphic width profile that swells on fast sweeps and tapers on curves',
    'Multi-strand spring and friction chase with tapered linear-gradient fading tails',
    'Crisp translucent specular spine highlight and subtle atmospheric dot matrix',
    'Curated Obsidian and Porcelain themes with idle figure-8 auto-flight',
  ],
};

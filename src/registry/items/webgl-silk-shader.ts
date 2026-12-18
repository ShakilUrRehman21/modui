import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/webgl-silk-shader/InteractiveWebGLSilkShader.tsx?raw';
import rawCssCode from '../../components/ui/webgl-silk-shader/InteractiveWebGLSilkShader.css?raw';

export const webglSilkShaderItem: ComponentRegistryItem = {
  id: 'webgl-silk-shader',
  slug: 'webgl-silk-shader',
  name: 'Interactive WebGL Silk Shader',
  description:
    'Three.js GLSL flowing liquid silk hero section with procedural directional sheen, pointer ripple field, customizable hero copy + CTA, and Web Audio chimes.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'silk',
    'webgl',
    'glsl',
    'shader',
    'landing-page',
    'background',
  ],
  status: 'published',
  publishedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-silk-shader/InteractiveWebGLSilkShader.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-silk-shader/InteractiveWebGLSilkShader.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLSilkShader.tsx and InteractiveWebGLSilkShader.css into your project:
import { InteractiveWebGLSilkShader } from '@/components/ui/webgl-silk-shader';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLSilkShader } from '@/components/ui/webgl-silk-shader';

export function ProductHero() {
  return (
    <InteractiveWebGLSilkShader
      variant="cobalt-silk"
      kicker="Liquid Silk Shader"
      headline="Fluid depth for modern product launches"
      ctaLabel="Explore Docs →"
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-silk' | 'emerald-silk' | 'obsidian-chrome' | 'porcelain-silk'",
      defaultValue: "'cobalt-silk'",
      description: 'Color palette for silk folds and foreground hero typography.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Silk fold flow speed multiplier.',
    },
    {
      name: 'scale',
      type: 'number',
      defaultValue: '1',
      description: 'Procedural silk wave frequency scale.',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'Liquid Silk Shader'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Fluid depth for modern product launches'",
      description: 'Primary hero headline.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      defaultValue: "'Explore Docs →'",
      description: 'Primary hero call-to-action button text.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio resonant chime on click ripple.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a silk ripple.',
    'Respects prefers-reduced-motion by pausing continuous shader time.',
    'Includes a graceful CSS gradient fallback when WebGL is unavailable.',
  ],
  features: [
    'Three.js Orthographic GLSL liquid silk fragment shader with pointer ripple field',
    'Built-in hero kicker, headline, subtitle, and CTA button (or custom children slot)',
    'Light & dark mode palettes (including porcelain-silk)',
    'Imperative handle: triggerRipple() and reset()',
  ],
};

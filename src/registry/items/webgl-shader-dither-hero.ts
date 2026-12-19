import type { ComponentRegistryItem } from '../types';

export const webglShaderDitherHeroItem: ComponentRegistryItem = {
  id: 'webgl-shader-dither-hero',
  slug: 'webgl-shader-dither-hero',
  name: 'Interactive WebGL Shader Dither Hero',
  description:
    'Three.js GLSL ordered Bayer 4x4 dithering hero section with fluid FBM energy, pointer heat bloom, click shockwave ripple, and customizable editorial hero typography.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'dither',
    'bayer',
    'webgl',
    'glsl',
    'shader',
    'editorial',
    'landing-page',
  ],
  status: 'published',
  publishedAt: '2026-12-19',
  updatedAt: '2026-12-19',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-shader-dither-hero/InteractiveWebGLShaderDitherHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-shader-dither-hero/InteractiveWebGLShaderDitherHero.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLShaderDitherHero.tsx and InteractiveWebGLShaderDitherHero.css into your project:
import { InteractiveWebGLShaderDitherHero } from '@/components/ui/webgl-shader-dither-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLShaderDitherHero } from '@/components/ui/webgl-shader-dither-hero';

export function LandingHero() {
  return (
    <InteractiveWebGLShaderDitherHero
      variant="cobalt-ink"
      kicker="Ordered Bayer Dither Shader"
      headline="Design software with tactile texture"
      ctaLabel="Get Started →"
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-ink' | 'amber-paper' | 'emerald-signal' | 'porcelain-ink'",
      defaultValue: "'cobalt-ink'",
      description: 'Color palette for the dithered fluid field and hero typography.',
    },
    {
      name: 'pixelScale',
      type: 'number',
      defaultValue: '3',
      description: 'Bayer 4x4 dither cell pixel scale.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Fluid animation speed multiplier.',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'Ordered Bayer Dither Shader'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Design software with tactile texture'",
      description: 'Primary hero headline.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      defaultValue: "'Get Started →'",
      description: 'Primary hero call-to-action button text.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio tactile chime on click ripple.',
    },
  ],
  features: [
    'Real-time GPU 4x4 Bayer ordered dithering over fluid FBM energy',
    'Pointer heat bloom and click-triggered radial shockwave ripple',
    'Four curated palettes including Porcelain Ink light mode',
    'Auto-pauses offscreen and respects prefers-reduced-motion',
  ],
  accessibilityNotes: [
    'Keyboard accessible region (Enter or Space triggers ripple pulse).',
    'Pauses shader time progression when prefers-reduced-motion is enabled.',
    'Includes static CSS gradient fallback when WebGL context is unavailable.',
  ],
};

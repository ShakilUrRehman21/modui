import type { ComponentRegistryItem } from '../types';

export const webglLightfallHeroItem: ComponentRegistryItem = {
  id: 'webgl-lightfall-hero',
  slug: 'webgl-lightfall-hero',
  name: 'Interactive WebGL Lightfall Hero',
  description:
    'Three.js GLSL curved-tunnel falling light streaks hero with pointer deflection, click warp-trail stretch, and customizable hero typography + CTA.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'lightfall',
    'webgl',
    'glsl',
    'shader',
    'landing-page',
    'background',
  ],
  status: 'published',
  publishedAt: '2026-12-24',
  updatedAt: '2026-12-24',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-lightfall-hero/InteractiveWebGLLightfallHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-lightfall-hero/InteractiveWebGLLightfallHero.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLLightfallHero.tsx and InteractiveWebGLLightfallHero.css into your project:
import { InteractiveWebGLLightfallHero } from '@/components/ui/webgl-lightfall-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLLightfallHero } from '@/components/ui/webgl-lightfall-hero';

export function LandingHero() {
  return (
    <InteractiveWebGLLightfallHero
      variant="cobalt-lightfall"
      kicker="WebGL Lightfall"
      headline="Precision light shafts at 60fps"
      ctaLabel="Explore Now →"
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-lightfall' | 'emerald-lightfall' | 'amber-lightfall' | 'porcelain-lightfall'",
      defaultValue: "'cobalt-lightfall'",
      description: 'Color palette for falling light streaks and hero typography.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '0.35',
      description: 'Light streak fall speed multiplier.',
    },
    {
      name: 'streakCount',
      type: 'number',
      defaultValue: '10',
      description: 'Number of falling light streak layers (2 to 16).',
    },
    {
      name: 'glow',
      type: 'number',
      defaultValue: '1',
      description: 'Overall streak and top-light bloom intensity.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Play synthesized Web Audio chime on click warp.',
    },
  ],
  accessibilityNotes: [
    'Interactive container uses role="button" with keyboard Enter/Space activation.',
    'Respects prefers-reduced-motion by pausing continuous streak animation.',
    'Includes a static CSS radial-gradient fallback when WebGL is unavailable.',
  ],
  features: [
    'Three.js GLSL curved-tunnel falling light streaks with top bloom source',
    'Dynamic pointer deflection and click-triggered warp-trail stretch',
    '4 built-in themes including Porcelain Lightfall for light mode',
    'IntersectionObserver & visibilitychange auto-pause for 60fps efficiency',
  ],
};

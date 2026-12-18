import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/webgl-aurora-backdrop/InteractiveWebGLAuroraBackdrop.tsx?raw';
import rawCssCode from '../../components/ui/webgl-aurora-backdrop/InteractiveWebGLAuroraBackdrop.css?raw';

export const webglAuroraBackdropItem: ComponentRegistryItem = {
  id: 'webgl-aurora-backdrop',
  slug: 'webgl-aurora-backdrop',
  name: 'Interactive WebGL Aurora Backdrop',
  description:
    'Three.js GLSL flowing Aurora Borealis hero section with multi-octave northern lights bands, pointer light warp, click surge, and customizable hero typography + CTA.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'aurora',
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
    'src/components/ui/webgl-aurora-backdrop/InteractiveWebGLAuroraBackdrop.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-aurora-backdrop/InteractiveWebGLAuroraBackdrop.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLAuroraBackdrop.tsx and InteractiveWebGLAuroraBackdrop.css into your project:
import { InteractiveWebGLAuroraBackdrop } from '@/components/ui/webgl-aurora-backdrop';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLAuroraBackdrop } from '@/components/ui/webgl-aurora-backdrop';

export function LandingHero() {
  return (
    <InteractiveWebGLAuroraBackdrop
      variant="cobalt-aurora"
      kicker="WebGL Aurora Shader"
      headline="Ship interfaces that feel alive at 60fps"
      ctaLabel="Get Started →"
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-aurora' | 'emerald-borealis' | 'solar-horizon' | 'porcelain-aurora'",
      defaultValue: "'cobalt-aurora'",
      description: 'Color palette for aurora bands and foreground hero typography.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Aurora animation speed multiplier.',
    },
    {
      name: 'intensity',
      type: 'number',
      defaultValue: '1',
      description: 'Aurora band brightness intensity.',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'WebGL Aurora Shader'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Ship interfaces that feel alive at 60fps'",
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
      description: 'Enable Web Audio harmonic chord on click surge.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger an aurora surge.',
    'Respects prefers-reduced-motion by pausing continuous shader time.',
    'Includes a graceful CSS radial-gradient fallback when WebGL is unavailable.',
  ],
  features: [
    'Three.js Orthographic GLSL Aurora Borealis fragment shader with pointer light warp',
    'Built-in hero kicker, headline, subtitle, and CTA button (or custom children slot)',
    'Light & dark mode palettes (including porcelain-aurora)',
    'Imperative handle: triggerSurge() and reset()',
  ],
};

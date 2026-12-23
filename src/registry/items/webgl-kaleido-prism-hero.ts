import type { ComponentRegistryItem } from '../types';

export const webglKaleidoPrismHeroItem: ComponentRegistryItem = {
  id: 'webgl-kaleido-prism-hero',
  slug: 'webgl-kaleido-prism-hero',
  name: 'Interactive WebGL Kaleido Prism Hero',
  description:
    'Three.js GLSL 6-fold optical kaleidoscope prism hero section folding smooth light waves into crisp geometric facets that rotate with pointer movement.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'kaleidoscope',
    'prism',
    'symmetry',
    'webgl',
    'glsl',
    'shader',
    'landing-page',
  ],
  status: 'published',
  publishedAt: '2026-12-23',
  updatedAt: '2026-12-23',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-kaleido-prism-hero/InteractiveWebGLKaleidoPrismHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-kaleido-prism-hero/InteractiveWebGLKaleidoPrismHero.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLKaleidoPrismHero.tsx and InteractiveWebGLKaleidoPrismHero.css into your project:
import { InteractiveWebGLKaleidoPrismHero } from '@/components/ui/webgl-kaleido-prism-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLKaleidoPrismHero } from '@/components/ui/webgl-kaleido-prism-hero';

export function LandingHero() {
  return (
    <InteractiveWebGLKaleidoPrismHero
      variant="prism-cobalt"
      folds={6}
      kicker="6-Fold Kaleido Prism"
      headline="Symmetry engineered for impact"
      ctaLabel="Launch Studio →"
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'prism-cobalt' | 'emerald-facet' | 'ultraviolet-cut' | 'porcelain-prism'",
      defaultValue: "'prism-cobalt'",
      description: 'Color palette for the kaleidoscope prism and hero typography.',
    },
    {
      name: 'folds',
      type: 'number',
      defaultValue: '6',
      description: 'Number of optical mirror symmetry folds (4, 6, or 8).',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Prism rotation speed multiplier.',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'6-Fold Kaleido Prism'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Symmetry engineered for impact'",
      description: 'Primary hero headline.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      defaultValue: "'Launch Studio →'",
      description: 'Primary hero call-to-action button text.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio chime on click symmetry pulse.',
    },
  ],
  features: [
    'Configurable 4-fold, 6-fold, or 8-fold optical mirror symmetry in GLSL',
    'Pointer-tracked facet rotation and click-triggered symmetry pulses',
    'Four curated palettes including Porcelain Prism light mode',
    'Auto-pauses offscreen and respects prefers-reduced-motion',
  ],
  accessibilityNotes: [
    'Uses role="button" on the interactive WebGL stage (Enter or Space triggers pulse).',
    'Avoids innerHTML on React-managed stage element and detaches renderer cleanly.',
  ],
};

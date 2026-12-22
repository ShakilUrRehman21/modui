import type { ComponentRegistryItem } from '../types';

export const webglOpticalCausticsHeroItem: ComponentRegistryItem = {
  id: 'webgl-optical-caustics-hero',
  slug: 'webgl-optical-caustics-hero',
  name: 'Interactive WebGL Optical Caustics Hero',
  description:
    'Three.js GLSL dual-layer Voronoi optical caustics hero section with water-light interference, pointer ripple distortion, and click-triggered caustic surges.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'caustics',
    'voronoi',
    'water',
    'webgl',
    'glsl',
    'shader',
    'landing-page',
  ],
  status: 'published',
  publishedAt: '2026-12-22',
  updatedAt: '2026-12-22',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-optical-caustics-hero/InteractiveWebGLOpticalCausticsHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-optical-caustics-hero/InteractiveWebGLOpticalCausticsHero.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLOpticalCausticsHero.tsx and InteractiveWebGLOpticalCausticsHero.css into your project:
import { InteractiveWebGLOpticalCausticsHero } from '@/components/ui/webgl-optical-caustics-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLOpticalCausticsHero } from '@/components/ui/webgl-optical-caustics-hero';

export function LandingHero() {
  return (
    <InteractiveWebGLOpticalCausticsHero
      variant="ocean-caustics"
      kicker="Optical Caustics Shader"
      headline="Fluid clarity in every interaction"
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
      type: "'ocean-caustics' | 'cobalt-pool' | 'emerald-lagoon' | 'porcelain-caustics'",
      defaultValue: "'ocean-caustics'",
      description: 'Color palette for the Voronoi caustics and hero typography.',
    },
    {
      name: 'causticScale',
      type: 'number',
      defaultValue: '3.2',
      description: 'Voronoi caustic pattern density scale.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Caustic animation speed multiplier.',
    },
    {
      name: 'kicker',
      type: 'string',
      defaultValue: "'Optical Caustics Shader'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Fluid clarity in every interaction'",
      description: 'Primary hero headline.',
    },
    {
      name: 'ctaLabel',
      type: 'string',
      defaultValue: "'Explore Now →'",
      description: 'Primary hero call-to-action button text.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio chime on click caustic surge.',
    },
  ],
  features: [
    'Dual-layer Voronoi water-light interference caustics in GLSL',
    'Pointer ripple distortion and click-triggered caustic surges',
    'Four curated palettes including Porcelain Caustics light mode',
    'Auto-pauses offscreen and respects prefers-reduced-motion',
  ],
  accessibilityNotes: [
    'Uses role="button" on the interactive WebGL stage (Enter or Space triggers surge).',
    'Avoids innerHTML on React-managed stage element and detaches renderer cleanly.',
  ],
};

import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/webgl-crystal-facet/InteractiveWebGLCrystalFacet.tsx?raw';
import rawCssCode from '../../components/ui/webgl-crystal-facet/InteractiveWebGLCrystalFacet.css?raw';

export const webglCrystalFacetItem: ComponentRegistryItem = {
  id: 'webgl-crystal-facet',
  slug: 'webgl-crystal-facet',
  name: 'Interactive WebGL Crystal Facet',
  description:
    'Flat-shaded Three.js 3D crystal polyhedron that smoothly morphs between four iconic jewel cuts on click, with drag-to-orbit inertia, dual pointer-steered lights, and Web Audio chimes.',
  category: '3D & Interactive Showcase',
  tags: [
    'webgl',
    'threejs',
    '3d',
    'crystal',
    'morph',
    'shader',
    'polyhedron',
    'hero',
  ],
  status: 'published',
  publishedAt: '2026-12-17',
  updatedAt: '2026-12-17',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-crystal-facet/InteractiveWebGLCrystalFacet.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-crystal-facet/InteractiveWebGLCrystalFacet.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLCrystalFacet.tsx and InteractiveWebGLCrystalFacet.css into your project:
import { InteractiveWebGLCrystalFacet } from '@/components/ui/webgl-crystal-facet';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLCrystalFacet } from '@/components/ui/webgl-crystal-facet';

export function HeroCrystalFacet() {
  return (
    <InteractiveWebGLCrystalFacet
      variant="cobalt-sapphire"
      cut="platonic"
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-sapphire' | 'emerald-jade' | 'obsidian-chrome' | 'porcelain-quartz'",
      defaultValue: "'cobalt-sapphire'",
      description: 'Color palette for crystal facets, Fresnel rim, and backdrop.',
    },
    {
      name: 'cut',
      type: "'platonic' | 'brilliant' | 'octahedron' | 'obelisk'",
      defaultValue: "'platonic'",
      description: 'Controlled crystal cut preset (cycles on click when uncontrolled).',
    },
    {
      name: 'showLabel',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Show subtle cut name badge in the bottom-left corner.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio crystalline chime when morphing cuts.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to cycle crystal cuts.',
    'Respects prefers-reduced-motion by snapping geometry transitions and pausing idle rotation.',
    'Includes a graceful CSS gem fallback when WebGL is unavailable.',
  ],
  features: [
    'Smooth 60fps 3D vertex morphing across 4 jewel cuts: Platonic Crystal, Brilliant Cut Gem, Octahedral Diamond, and Quartz Obelisk',
    'Dynamic per-frame flat facet normal recomputation for razor-sharp specular reflections',
    'Drag-to-orbit inertia plus pointer-steered dual chromatic lights',
    'Imperative handle: nextCut() and reset()',
    'Light & dark mode palettes (including porcelain-quartz)',
  ],
};

import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/webgl-iridescent-blob/InteractiveWebGLIridescentBlob.tsx?raw';
import rawCssCode from '../../components/ui/webgl-iridescent-blob/InteractiveWebGLIridescentBlob.css?raw';

export const webglIridescentBlobItem: ComponentRegistryItem = {
  id: 'webgl-iridescent-blob',
  slug: 'webgl-iridescent-blob',
  name: 'Interactive WebGL Iridescent Blob',
  description:
    'Real-time Three.js GLSL vertex-displaced Fresnel shader sphere with organic liquid morphing, drag-to-orbit inertia, pointer rim light, and Web Audio harmonic pulse.',
  category: '3D & Interactive Showcase',
  tags: [
    'webgl',
    'threejs',
    'glsl',
    'shader',
    '3d',
    'fresnel',
    'iridescent',
    'hero',
  ],
  status: 'published',
  publishedAt: '2026-12-15',
  updatedAt: '2026-12-15',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-iridescent-blob/InteractiveWebGLIridescentBlob.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-iridescent-blob/InteractiveWebGLIridescentBlob.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLIridescentBlob.tsx and InteractiveWebGLIridescentBlob.css into your project:
import { InteractiveWebGLIridescentBlob } from '@/components/ui/webgl-iridescent-blob';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLIridescentBlob } from '@/components/ui/webgl-iridescent-blob';

export function HeroIridescentBlob() {
  return (
    <InteractiveWebGLIridescentBlob
      variant="cobalt-prism"
      surface="iridescent"
      displacement={0.15}
      speed={1}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-prism' | 'emerald-aurora' | 'obsidian-chrome' | 'solar-amber' | 'porcelain-prism'",
      defaultValue: "'cobalt-prism'",
      description: 'Color palette for Fresnel rim lighting and core shading.',
    },
    {
      name: 'surface',
      type: "'iridescent' | 'wireframe' | 'hybrid'",
      defaultValue: "'iridescent'",
      description: 'Shader rendering mode: solid Fresnel, wireframe lattice, or hybrid.',
    },
    {
      name: 'displacement',
      type: 'number',
      defaultValue: '0.15',
      description: 'Vertex shader organic harmonic displacement amplitude.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Time multiplier for liquid morphing and idle rotation.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized harmonic chord on click/pulse.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a harmonic pulse.',
    'Respects prefers-reduced-motion by pausing continuous morph time while keeping pointer and keyboard pulse active.',
    'Includes a graceful CSS orb fallback when WebGL is unavailable.',
  ],
  features: [
    'Three.js custom GLSL vertex displacement with finite-difference normal reconstruction',
    'Fresnel iridescent rim lighting and pointer-steered Blinn-Phong specular highlights',
    'Three surface modes: Iridescent, Wireframe, and Hybrid',
    'Drag-to-orbit inertia plus click and keyboard harmonic surge',
    'Imperative handle: triggerPulse() and reset()',
  ],
};

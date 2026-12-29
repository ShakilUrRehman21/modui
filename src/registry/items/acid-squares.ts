import type { ComponentRegistryItem } from '../types';

export const acidSquaresItem: ComponentRegistryItem = {
  id: 'acid-squares',
  slug: 'acid-squares',
  name: 'Interactive Acid Squares',
  description:
    'Perspective-tilted 3D beveled tile heightfield driven by Three.js and custom GLSL shaders with orbiting dual-hue specular lighting, periodic squircle/round pulse ripples, pointer press/lift physics, and film grain.',
  category: '3D & Interactive Showcase',
  tags: [
    'webgl',
    'threejs',
    'shader',
    'glsl',
    'background',
    'tiles',
    'ripples',
  ],
  status: 'published',
  publishedAt: '2026-12-29',
  updatedAt: '2026-12-29',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/acid-squares/InteractiveAcidSquares.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/acid-squares/InteractiveAcidSquares.tsx',
  installSnippet: `// 1. Copy InteractiveAcidSquares.tsx and InteractiveAcidSquares.css into your project:
import { InteractiveAcidSquares } from '@/components/ui/acid-squares';`,
  codeSnippet: `import React from 'react';
import { InteractiveAcidSquares } from '@/components/ui/acid-squares';

export function AcidSquaresHero() {
  return (
    <div style={{ width: '100%', height: '560px', position: 'relative' }}>
      <InteractiveAcidSquares
        color="#0b0b0c"
        accentColor="#ff4fb8"
        secondaryColor="#3b6bff"
        lighting="split"
        shape="square"
        hoverEffect="press"
        pulseOnClick
      />
    </div>
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'color',
      type: 'string',
      defaultValue: "'#0b0b0c'",
      description: 'Base tile surface color.',
    },
    {
      name: 'accentColor',
      type: 'string',
      defaultValue: "'#ff4fb8'",
      description: 'Primary orbiting light color.',
    },
    {
      name: 'secondaryColor',
      type: 'string',
      defaultValue: "'#3b6bff'",
      description: 'Secondary orbiting light color.',
    },
    {
      name: 'lighting',
      type: "'split' | 'backlit' | 'overhead'",
      defaultValue: "'split'",
      description: 'Spatial dual-light rig configuration.',
    },
    {
      name: 'shape',
      type: "'square' | 'round'",
      defaultValue: "'square'",
      description: 'Propagating ripple contour metric.',
    },
    {
      name: 'hoverEffect',
      type: "'press' | 'lift' | 'none'",
      defaultValue: "'press'",
      description: 'Pointer-driven surface depression or elevation response.',
    },
    {
      name: 'tileSize',
      type: 'number',
      defaultValue: '1',
      description: 'Scale multiplier for individual beveled tile spacing.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '0.12',
      description: 'Fractional gap between adjacent tiles (0–0.6).',
    },
    {
      name: 'roundness',
      type: 'number',
      defaultValue: '0.25',
      description: 'Corner radius factor per tile (0–1).',
    },
    {
      name: 'gloss',
      type: 'number',
      defaultValue: '0.6',
      description: 'Specular highlight and Fresnel sheen intensity (0–1).',
    },
    {
      name: 'tilt',
      type: 'number',
      defaultValue: '0.7',
      description: 'Camera pitch angle from top-down (0) to horizon (1).',
    },
    {
      name: 'pulseOnClick',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Emits a shockwave ripple from the clicked ground coordinate.',
    },
    {
      name: 'detail',
      type: "'low' | 'medium' | 'high'",
      defaultValue: "'medium'",
      description: 'Subdivided mesh tessellation density.',
    },
    {
      name: 'lightMode',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Switches to daylight diffuse/specular shading for bright stages.',
    },
  ],
  accessibilityNotes: [
    'Purely decorative background surface marked aria-hidden="true" so assistive technologies skip the canvas.',
    'Respects prefers-reduced-motion by disabling continuous wave motion, camera parallax, and click shockwaves.',
    'Automatically pauses rendering when off-screen via IntersectionObserver or when the browser tab is hidden.',
  ],
  features: [
    '100% original Three.js + GLSL ES 1.00 beveled-tile heightfield shader',
    'Dual orbiting accent/secondary lights with Blinn-Phong gloss, Fresnel rim, and bevel AO',
    'Three lighting rigs (split, backlit, overhead) and daylight light mode',
    'Pointer raycast press/lift spring indentation, camera parallax, and click shockwaves',
    'Transparent full-bleed stage with zero wrapper box chrome',
  ],
};

import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/webgl-shader-ribbon-plane/InteractiveWebGLShaderRibbonPlane.tsx?raw';
import rawCssCode from '../../components/ui/webgl-shader-ribbon-plane/InteractiveWebGLShaderRibbonPlane.css?raw';

export const webglShaderRibbonPlaneItem: ComponentRegistryItem = {
  id: 'webgl-shader-ribbon-plane',
  slug: 'webgl-shader-ribbon-plane',
  name: 'Interactive WebGL Shader Ribbon Plane',
  description:
    '3D perspective Three.js GLSL silk-wave wireframe lattice tilted in space with Gaussian pointer elevation field, wave topology presets, and Web Audio harmonic ripples.',
  category: '3D & Interactive Showcase',
  tags: [
    'webgl',
    'threejs',
    'glsl',
    'shader',
    '3d',
    'wireframe',
    'ribbon',
    'hero',
  ],
  status: 'published',
  publishedAt: '2026-12-16',
  updatedAt: '2026-12-16',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-shader-ribbon-plane/InteractiveWebGLShaderRibbonPlane.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-shader-ribbon-plane/InteractiveWebGLShaderRibbonPlane.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLShaderRibbonPlane.tsx and InteractiveWebGLShaderRibbonPlane.css into your project:
import { InteractiveWebGLShaderRibbonPlane } from '@/components/ui/webgl-shader-ribbon-plane';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLShaderRibbonPlane } from '@/components/ui/webgl-shader-ribbon-plane';

export function HeroShaderRibbonPlane() {
  return (
    <InteractiveWebGLShaderRibbonPlane
      variant="cobalt-silk"
      pattern="silk"
      amplitude={1}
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
      type: "'cobalt-silk' | 'emerald-weave' | 'obsidian-silver' | 'porcelain-silk'",
      defaultValue: "'cobalt-silk'",
      description: 'Color palette for contour lines and ambient backdrop.',
    },
    {
      name: 'pattern',
      type: "'silk' | 'ripple' | 'ridged'",
      defaultValue: "'silk'",
      description: 'Vertex shader wave field topology.',
    },
    {
      name: 'amplitude',
      type: 'number',
      defaultValue: '1',
      description: 'Wave displacement amplitude multiplier.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Animation speed multiplier.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized chime on click/ripple.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger a ripple pulse.',
    'Respects prefers-reduced-motion by pausing continuous wave time while preserving pointer elevation and pulse.',
    'Includes a graceful CSS mesh fallback when WebGL is unavailable.',
  ],
  features: [
    'Three.js LineSegments wireframe lattice with custom GLSL vertex elevation field',
    'Three wave topologies: Silk, Ripple, and Ridged',
    'Gaussian pointer elevation lift plus click/keyboard harmonic ripple surge',
    'Imperative handle: triggerRipple() and reset()',
    'Light & dark mode palettes (including porcelain-silk)',
  ],
};

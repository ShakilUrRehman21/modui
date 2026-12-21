import type { ComponentRegistryItem } from '../types';

export const webglThermalFlowHeroItem: ComponentRegistryItem = {
  id: 'webgl-thermal-flow-hero',
  slug: 'webgl-thermal-flow-hero',
  name: 'Interactive WebGL Thermal Flow Hero',
  description:
    'Three.js GLSL infrared thermal curl-flow hero section where pointer movement radiates live heat and clicks emit radial thermal shockwaves.',
  category: 'Hero Sections',
  tags: [
    'hero',
    'thermal',
    'infrared',
    'webgl',
    'glsl',
    'shader',
    'landing-page',
  ],
  status: 'published',
  publishedAt: '2026-12-21',
  updatedAt: '2026-12-21',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/webgl-thermal-flow-hero/InteractiveWebGLThermalFlowHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/webgl-thermal-flow-hero/InteractiveWebGLThermalFlowHero.tsx',
  installSnippet: `// 1. Copy InteractiveWebGLThermalFlowHero.tsx and InteractiveWebGLThermalFlowHero.css into your project:
import { InteractiveWebGLThermalFlowHero } from '@/components/ui/webgl-thermal-flow-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveWebGLThermalFlowHero } from '@/components/ui/webgl-thermal-flow-hero';

export function LandingHero() {
  return (
    <InteractiveWebGLThermalFlowHero
      variant="infrared-studio"
      kicker="Thermal Curl-Flow Shader"
      headline="Real-time energy, sculpted by you"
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
      type: "'infrared-studio' | 'cobalt-heat' | 'solar-ember' | 'porcelain-thermal'",
      defaultValue: "'infrared-studio'",
      description: 'Color palette for the thermal spectrum and hero typography.',
    },
    {
      name: 'heatIntensity',
      type: 'number',
      defaultValue: '1',
      description: 'Pointer heat radius multiplier.',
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
      defaultValue: "'Thermal Curl-Flow Shader'",
      description: 'Top badge pill text.',
    },
    {
      name: 'headline',
      type: 'string',
      defaultValue: "'Real-time energy, sculpted by you'",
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
      description: 'Enable Web Audio chime on click thermal wave.',
    },
  ],
  features: [
    'Multi-octave fluid turbulence mapped to an infrared thermal spectrum',
    'Live pointer heat radiation and click-triggered radial shockwaves',
    'Four curated palettes including Porcelain Thermal light mode',
    'Auto-pauses offscreen and respects prefers-reduced-motion',
  ],
  accessibilityNotes: [
    'Uses role="button" on the interactive WebGL stage (Enter or Space triggers wave).',
    'Avoids innerHTML on React-managed stage element and detaches renderer cleanly.',
  ],
};

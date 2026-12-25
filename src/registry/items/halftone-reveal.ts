import type { ComponentRegistryItem } from '../types';

export const halftoneRevealItem: ComponentRegistryItem = {
  id: 'halftone-reveal',
  slug: 'halftone-reveal',
  name: 'Interactive Halftone Reveal',
  description:
    'Real-time WebGL halftone print shader that renders any photo with rotated mono, duotone, or color ink screens and reveals the crisp full-detail image beneath your cursor and click bursts.',
  category: 'Typography & Motion',
  tags: [
    'halftone',
    'reveal',
    'webgl',
    'glsl',
    'shader',
    'print',
    'image',
  ],
  status: 'published',
  publishedAt: '2026-12-25',
  updatedAt: '2026-12-25',
  version: '2.0.0',
  sourceLocation:
    'src/components/ui/halftone-reveal/InteractiveHalftoneReveal.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/halftone-reveal/InteractiveHalftoneReveal.tsx',
  installSnippet: `// 1. Copy InteractiveHalftoneReveal.tsx and InteractiveHalftoneReveal.css into your project:
import { InteractiveHalftoneReveal } from '@/components/ui/halftone-reveal';`,
  codeSnippet: `import React from 'react';
import { InteractiveHalftoneReveal } from '@/components/ui/halftone-reveal';

export function PrintReveal() {
  return (
    <InteractiveHalftoneReveal
      mode="duotone"
      shape="dot"
      cellSize={7}
      angle={45}
      inkColor="#120f17"
      accentColor="#ff4f2a"
      paperColor="#ffffff"
      wander
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'src',
      type: 'string',
      defaultValue: 'Default studio portrait URL',
      description: 'CORS-enabled image URL to print as a halftone screen.',
    },
    {
      name: 'fit',
      type: "'cover' | 'contain'",
      defaultValue: "'cover'",
      description: 'Image scaling mode inside the container.',
    },
    {
      name: 'mode',
      type: "'mono' | 'duotone' | 'color'",
      defaultValue: "'mono'",
      description: 'Print mode: single ink, two angled ink plates, or offset RGB color.',
    },
    {
      name: 'shape',
      type: "'dot' | 'ellipse' | 'square' | 'diamond' | 'line' | 'cross'",
      defaultValue: "'dot'",
      description: 'Geometric SDF mark shape used for the halftone screen.',
    },
    {
      name: 'cellSize',
      type: 'number',
      defaultValue: '7',
      description: 'Halftone screen grid cell size in CSS pixels.',
    },
    {
      name: 'angle',
      type: 'number',
      defaultValue: '45',
      description: 'Rotation angle of the halftone screen in degrees.',
    },
    {
      name: 'dotScale',
      type: 'number',
      defaultValue: '1',
      description: 'Multiplier for halftone mark size.',
    },
    {
      name: 'roughness',
      type: 'number',
      defaultValue: '0',
      description: 'Simulated ink spread edge roughness (0 to 1).',
    },
    {
      name: 'misregistration',
      type: 'number',
      defaultValue: '0',
      description: 'Print plate offset between ink layers (0 to 1).',
    },
    {
      name: 'invert',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Prints a negative halftone of the image.',
    },
    {
      name: 'wander',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Gently drifts the reveal spotlight when the pointer is idle.',
    },
  ],
  accessibilityNotes: [
    'Interactive container uses role="button" with keyboard Enter/Space burst activation.',
    'Respects prefers-reduced-motion by disabling idle wander and intro animation.',
    'Includes a CSS dot-grid fallback when WebGL is unavailable.',
  ],
  features: [
    '100% original Three.js + GLSL SDF halftone print engine',
    '3 print modes (Mono, Duotone, Color) and 6 mark shapes (Dot, Ellipse, Square, Diamond, Line, Cross)',
    'Real-time cursor reveal, idle wander spotlight, click-burst rippling ring, and center-out intro',
    'Offline-safe built-in procedural studio texture fallback if external image fails to load',
  ],
};

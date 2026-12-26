import type { ComponentRegistryItem } from '../types';

export const liquidDragItem: ComponentRegistryItem = {
  id: 'liquid-drag',
  slug: 'liquid-drag',
  name: 'Interactive Liquid Drag',
  description:
    'WebGL liquid-glass slide carousel with pointer-driven fluid meniscus bending, RGB chromatic dispersion, specular glass crest shine, spring snap physics, and keyboard navigation.',
  category: '3D & Interactive Showcase',
  tags: [
    'carousel',
    'liquid',
    'drag',
    'webgl',
    'glsl',
    'shader',
    'glass',
  ],
  status: 'published',
  publishedAt: '2026-12-26',
  updatedAt: '2026-12-26',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/liquid-drag/InteractiveLiquidDrag.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/liquid-drag/InteractiveLiquidDrag.tsx',
  installSnippet: `// 1. Copy InteractiveLiquidDrag.tsx and InteractiveLiquidDrag.css into your project:
import { InteractiveLiquidDrag } from '@/components/ui/liquid-drag';`,
  codeSnippet: `import React from 'react';
import { InteractiveLiquidDrag } from '@/components/ui/liquid-drag';

export function LiquidShowcase() {
  return (
    <InteractiveLiquidDrag
      distortion={1}
      dispersion={0.25}
      shine={0.85}
      rotateImages
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'items',
      type: 'LiquidDragItem[]',
      defaultValue: 'DEFAULT_LIQUID_ITEMS',
      description: 'Array of slide objects with title, subtitle, background, color, and accent.',
    },
    {
      name: 'distortion',
      type: 'number',
      defaultValue: '1',
      description: 'Strength of liquid refraction and bending along the moving edge.',
    },
    {
      name: 'dispersion',
      type: 'number',
      defaultValue: '0.25',
      description: 'RGB chromatic separation intensity at the liquid boundary.',
    },
    {
      name: 'shine',
      type: 'number',
      defaultValue: '0.85',
      description: 'Specular glass highlight intensity along the wave crest.',
    },
    {
      name: 'rotateImages',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Subtle rotational tilt as slides enter and leave.',
    },
    {
      name: 'autoPlay',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Automatically transitions to the next slide on an interval.',
    },
    {
      name: 'autoPlayInterval',
      type: 'number',
      defaultValue: '3800',
      description: 'Interval in milliseconds between automatic transitions.',
    },
    {
      name: 'dragSensitivity',
      type: 'number',
      defaultValue: '1',
      description: 'Multiplier for pointer drag distance to transition progress.',
    },
  ],
  accessibilityNotes: [
    'Carousel container uses role="region" with aria-roledescription="carousel" and Left/Right arrow keyboard navigation.',
    'Pagination dots use role="tab" with aria-selected and accessible slide labels.',
    'Respects prefers-reduced-motion by snapping transitions cleanly without continuous wave motion.',
  ],
  features: [
    '100% original Three.js + GLSL liquid-glass boundary transition shader',
    'Chromatic RGB dispersion & specular crest shine along the fluid meniscus',
    'Spring-damped drag & release snap physics with touch and keyboard support',
    'Zero external image dependencies with HiDPI CanvasTexture slide rendering',
  ],
};

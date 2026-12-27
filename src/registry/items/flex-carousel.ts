import type { ComponentRegistryItem } from '../types';

export const flexCarouselItem: ComponentRegistryItem = {
  id: 'flex-carousel',
  slug: 'flex-carousel',
  name: 'Interactive Flex Carousel',
  description:
    'Two-pass WebGL liquid-lens gallery carousel with super-ellipse optical refraction, RGB chromatic dispersion, spring inertia, choreographed intros, click-to-focus zoom, and odometer index counter.',
  category: '3D & Interactive Showcase',
  tags: [
    'carousel',
    'webgl',
    'glsl',
    'liquid',
    'lens',
    'dispersion',
    'gallery',
  ],
  status: 'published',
  publishedAt: '2026-12-27',
  updatedAt: '2026-12-27',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/flex-carousel/InteractiveFlexCarousel.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/flex-carousel/InteractiveFlexCarousel.tsx',
  installSnippet: `// 1. Copy InteractiveFlexCarousel.tsx and InteractiveFlexCarousel.css into your project:
import { InteractiveFlexCarousel } from '@/components/ui/flex-carousel';`,
  codeSnippet: `import React from 'react';
import { InteractiveFlexCarousel } from '@/components/ui/flex-carousel';

export function FlexShowcase() {
  return (
    <InteractiveFlexCarousel
      preset="liquid"
      intro="rise"
      fit="natural"
      cardHeight={0.5}
      bend={0.34}
      dispersion={0.45}
      tilt={62}
      focusOnClick
      captions
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'items',
      type: 'FlexCarouselItem[]',
      defaultValue: 'DEFAULT_ITEMS',
      description: 'Array of gallery items with src, alt, title, and optional subtitle.',
    },
    {
      name: 'variant',
      type: "'obsidian' | 'porcelain'",
      defaultValue: "'obsidian'",
      description: 'Surface theme palette for the stage, counter, and captions.',
    },
    {
      name: 'preset',
      type: "'liquid' | 'ribbon' | 'vortex' | 'arch'",
      defaultValue: "'liquid'",
      description: 'Optical lens geometry and refraction preset.',
    },
    {
      name: 'intro',
      type: "'rise' | 'bloom' | 'spin' | 'deal' | 'none'",
      defaultValue: "'rise'",
      description: 'Choreographed entrance animation when the carousel mounts or replays.',
    },
    {
      name: 'fit',
      type: "'natural' | 'portrait' | 'square' | 'landscape'",
      defaultValue: "'natural'",
      description: 'Aspect ratio mode for gallery cards.',
    },
    {
      name: 'cardHeight',
      type: 'number',
      defaultValue: '0.5',
      description: 'Normalized card height relative to the stage viewport height.',
    },
    {
      name: 'gap',
      type: 'number',
      defaultValue: '12',
      description: 'Horizontal gap in pixels between adjacent cards.',
    },
    {
      name: 'radius',
      type: 'number',
      defaultValue: '0',
      description: 'Signed-distance-field corner radius in pixels for each card.',
    },
    {
      name: 'bend',
      type: 'number',
      defaultValue: 'preset.bend',
      description: 'Optical refraction flow strength around the super-ellipse lens boundary.',
    },
    {
      name: 'dispersion',
      type: 'number',
      defaultValue: 'preset.dispersion',
      description: 'Multi-tap RGB chromatic aberration intensity along the curved lens rim.',
    },
    {
      name: 'tilt',
      type: 'number',
      defaultValue: 'preset.tilt',
      description: 'Rotation angle in degrees of the super-ellipse optical lens.',
    },
    {
      name: 'focusOnClick',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Expands the centered card into focus mode on click or Enter/Space.',
    },
    {
      name: 'autoplay',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Automatically advances to the next item after idle intervals.',
    },
    {
      name: 'captions',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Displays the odometer index counter and active item title/subtitle.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Synthesizes subtle Web Audio detent ticks on slide changes and focus.',
    },
  ],
  accessibilityNotes: [
    'Interactive stage uses role="region" with aria-roledescription="carousel", tabIndex={0}, and full keyboard navigation (Arrow keys, Home, End, Enter/Space, Escape).',
    'Respects prefers-reduced-motion by disabling continuous lens warp and switching intro choreography to a gentle fade.',
    'Odometer index counter and active caption use aria-live="polite" announcements.',
  ],
  features: [
    '100% original Three.js two-pass WebGLRenderTarget + super-ellipse optical lens GLSL shader',
    'Multi-tap spectral RGB dispersion and velocity-coupled squeeze physics',
    'Four optical presets (Liquid, Ribbon, Vortex, Arch) and five entrance choreographies',
    'Pointer drag with fling inertia, horizontal/vertical wheel capture, and click-to-focus zoom',
    'Odometer vertical digit-reel counter and native Web Audio API detent haptics',
  ],
};

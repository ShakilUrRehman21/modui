import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/pixel-transition-card/InteractivePixelTransitionCard.tsx?raw';
import rawCssCode from '../../components/ui/pixel-transition-card/InteractivePixelTransitionCard.css?raw';

export const interactivePixelTransitionCardItem: ComponentRegistryItem = {
  id: 'interactive-pixel-transition-card',
  slug: 'interactive-pixel-transition-card',
  name: 'Interactive Pixel Transition Card',
  description:
    'Staggered pixel-mosaic reveal card inspired by React Bits PixelTransition. Hovering or clicking dissolves the front showcase artwork into an animated grid of square, rounded, or circular pixels across random, diagonal, or ripple patterns.',
  category: '3D & Interactive Showcase',
  tags: [
    'pixel',
    'transition',
    'mosaic',
    'reveal',
    'card',
    'react-bits',
    'hover',
    'showcase',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-11-29',
  updatedAt: '2026-11-29',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/pixel-transition-card/InteractivePixelTransitionCard.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/pixel-transition-card/InteractivePixelTransitionCard.tsx',
  installSnippet: `// 1. Copy InteractivePixelTransitionCard.tsx and InteractivePixelTransitionCard.css into your project:
import { InteractivePixelTransitionCard } from '@/components/ui/pixel-transition-card';`,
  codeSnippet: `import React, { useRef } from 'react';
import {
  InteractivePixelTransitionCard,
  type InteractivePixelTransitionCardHandle,
} from '@/components/ui/pixel-transition-card';

export function ProductPixelReveal() {
  const cardRef = useRef<InteractivePixelTransitionCardHandle>(null);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 1rem' }}>
      <InteractivePixelTransitionCard
        ref={cardRef}
        gridSize={8}
        pixelShape="rounded"
        pattern="ripple"
        variant="obsidian-matrix"
        soundEnabled={true}
      />
    </div>
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'gridSize',
      type: 'number',
      defaultValue: '8',
      description: 'Number of rows and columns in the pixel mosaic grid (3 to 12).',
    },
    {
      name: 'pixelShape',
      type: "'square' | 'rounded' | 'circle'",
      defaultValue: "'rounded'",
      description: 'Geometric shape of individual mosaic pixel cells.',
    },
    {
      name: 'pattern',
      type: "'random' | 'diagonal' | 'ripple'",
      defaultValue: "'random'",
      description: 'Stagger timing algorithm for pixel dissolve waves.',
    },
    {
      name: 'trigger',
      type: "'hover' | 'click' | 'both'",
      defaultValue: "'both'",
      description: 'User interaction mode that triggers the pixel transition.',
    },
    {
      name: 'variant',
      type: "'obsidian-matrix' | 'porcelain-ink' | 'cyber-prism' | 'amber-studio'",
      defaultValue: "'obsidian-matrix'",
      description: 'Surface and pixel color palette.',
    },
    {
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
      defaultValue: "'md'",
      description: 'Card dimension scale.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enables Web Audio triangle arpeggio shimmers during transitions.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact non-overflowing mode for Explorer catalog cards.',
    },
    {
      name: 'onTransitionChange',
      type: '(revealed: boolean) => void',
      defaultValue: 'undefined',
      description: 'Callback fired when the card finishes swapping between front and back faces.',
    },
  ],
  features: [
    'Multi-Pattern Pixel Mosaic: Choose between organic Random scatter, Diagonal sweep, or center-out Ripple burst.',
    'Customizable Pixel Geometry: Switch between crisp Square, Rounded, or Circle pixel cells and 3x3 to 12x12 grids.',
    'Custom React Node Slots: Pass custom firstContent / secondContent or use built-in art & spec card props.',
    'Web Audio Shimmer Arpeggio: Ascending/descending harmonic chime when revealing or concealing.',
    'Zero External Dependencies: Pure standard CSS grid + transitions and React 19 forwardRef handle.',
  ],
  accessibilityNotes: [
    'Interactive card surface uses role="button", aria-pressed, and Enter/Space keyboard toggling.',
    'Pixel overlay grid is marked aria-hidden="true" so screen readers focus cleanly on content.',
    'Respects prefers-reduced-motion media query by disabling pixel transitions.',
  ],
};

import type { ComponentRegistryItem } from '../types';

export const halftoneRevealItem: ComponentRegistryItem = {
  id: 'halftone-reveal',
  slug: 'halftone-reveal',
  name: 'Interactive Halftone Reveal',
  description:
    'Canvas 2D staggered halftone dot-matrix reveal with radial, diagonal, top-down, and pointer-lens modes, plus click-to-replay and Web Audio feedback.',
  category: 'Typography & Motion',
  tags: [
    'halftone',
    'reveal',
    'canvas',
    'dot-grid',
    'transition',
    'animation',
  ],
  status: 'published',
  publishedAt: '2026-12-25',
  updatedAt: '2026-12-25',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/halftone-reveal/InteractiveHalftoneReveal.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/halftone-reveal/InteractiveHalftoneReveal.tsx',
  installSnippet: `// 1. Copy InteractiveHalftoneReveal.tsx and InteractiveHalftoneReveal.css into your project:
import { InteractiveHalftoneReveal } from '@/components/ui/halftone-reveal';`,
  codeSnippet: `import React from 'react';
import { InteractiveHalftoneReveal } from '@/components/ui/halftone-reveal';

export function RevealShowcase() {
  return (
    <InteractiveHalftoneReveal
      variant="cobalt-halftone"
      mode="radial"
      kicker="Halftone Matrix"
      headline="Crisp dot-grid reveal at 60fps"
      soundEnabled
    />
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-halftone' | 'emerald-halftone' | 'amber-halftone' | 'porcelain-halftone'",
      defaultValue: "'cobalt-halftone'",
      description: 'Color palette for the reveal surface and halftone mask.',
    },
    {
      name: 'mode',
      type: "'radial' | 'diagonal' | 'top-down' | 'pointer-lens'",
      defaultValue: "'radial'",
      description: 'Reveal wave pattern or interactive cursor lens mode.',
    },
    {
      name: 'dotSpacing',
      type: 'number',
      defaultValue: '18',
      description: 'Spacing in pixels between halftone grid dots.',
    },
    {
      name: 'speed',
      type: 'number',
      defaultValue: '1',
      description: 'Reveal wave animation speed multiplier.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Play synthesized Web Audio tick on replay.',
    },
  ],
  accessibilityNotes: [
    'Interactive container uses role="button" with keyboard Enter/Space replay.',
    'Respects prefers-reduced-motion by showing the revealed state immediately.',
  ],
  features: [
    'Staggered Canvas 2D halftone dot-matrix mask with crisp HiDPI scaling',
    '4 reveal modes: Radial, Diagonal, Top-Down, and interactive Pointer Lens',
    '4 built-in themes including Porcelain Halftone for light mode',
    'IntersectionObserver & visibilitychange auto-pause for 60fps efficiency',
  ],
};

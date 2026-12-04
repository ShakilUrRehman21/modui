import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/liquid-text-morph/InteractiveLiquidTextMorph.tsx?raw';
import rawCssCode from '../../components/ui/liquid-text-morph/InteractiveLiquidTextMorph.css?raw';

export const liquidTextMorphItem: ComponentRegistryItem = {
  id: 'liquid-text-morph',
  slug: 'liquid-text-morph',
  name: 'Interactive Liquid Text Morph',
  description:
    'Hover-triggered dual-layer SVG threshold cross-dissolve where words organically melt and reform into the next phrase, with configurable morph duration and Web Audio shimmer.',
  category: 'Typography & Motion',
  tags: [
    'typography',
    'text',
    'morph',
    'liquid',
    'svg-filter',
    'hover',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-04',
  updatedAt: '2026-12-04',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/liquid-text-morph/InteractiveLiquidTextMorph.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/liquid-text-morph/InteractiveLiquidTextMorph.tsx',
  installSnippet: `// 1. Copy InteractiveLiquidTextMorph.tsx and InteractiveLiquidTextMorph.css into your project:
import { InteractiveLiquidTextMorph } from '@/components/ui/liquid-text-morph';`,
  codeSnippet: `import React from 'react';
import { InteractiveLiquidTextMorph } from '@/components/ui/liquid-text-morph';

export function HeroHeadline() {
  return (
    <InteractiveLiquidTextMorph
      words={['ModUI', 'Motion', 'Physics', 'Tactile']}
      variant="obsidian-white"
      morphDuration={520}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    { name: 'words', type: 'string[]', defaultValue: "['ModUI', 'Motion', 'Physics', 'Tactile']", description: 'Array of words to cycle through on each hover.' },
    { name: 'variant', type: "'obsidian-white' | 'cobalt-glow' | 'emerald-mint' | 'porcelain-ink'", defaultValue: "'obsidian-white'", description: 'Color theme for the morphing typography.' },
    { name: 'morphDuration', type: 'number', defaultValue: '520', description: 'Duration of the liquid morph transition in milliseconds.' },
    { name: 'soundEnabled', type: 'boolean', defaultValue: 'true', description: 'Enable Web Audio shimmer on morph.' },
    { name: 'compact', type: 'boolean', defaultValue: 'false', description: 'Compact sizing for grid previews.' },
  ],
  accessibilityNotes: [
    'Keyboard accessible via Enter/Space with role="button" and tabIndex={0}.',
    'Respects prefers-reduced-motion by swapping words cleanly without blur.',
  ],
  features: [
    'Hover-triggered SVG feColorMatrix threshold liquid cross-dissolve',
    'Unique per-instance SVG filter IDs for safe multi-instance rendering',
    'Four color variants with light and dark theme support',
    'Imperative handle: triggerMorph() and reset()',
    'Native Web Audio API shimmer haptics',
  ],
};

import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/gooey-aura-hero/InteractiveGooeyAuraHero.tsx?raw';
import rawCssCode from '../../components/ui/gooey-aura-hero/InteractiveGooeyAuraHero.css?raw';

export const gooeyAuraHeroItem: ComponentRegistryItem = {
  id: 'gooey-aura-hero',
  slug: 'gooey-aura-hero',
  name: 'Interactive Gooey Aura Hero',
  description:
    'Organic SVG feColorMatrix metaball aura hero stage with liquid surface-tension bridges that coalesce smoothly around your cursor and pulse on click.',
  category: '3D & Interactive Showcase',
  tags: [
    'svg-filter',
    'metaballs',
    'gooey',
    'aura',
    'hero',
    'background',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-14',
  updatedAt: '2026-12-14',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/gooey-aura-hero/InteractiveGooeyAuraHero.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/gooey-aura-hero/InteractiveGooeyAuraHero.tsx',
  installSnippet: `// 1. Copy InteractiveGooeyAuraHero.tsx and InteractiveGooeyAuraHero.css into your project:
import { InteractiveGooeyAuraHero } from '@/components/ui/gooey-aura-hero';`,
  codeSnippet: `import React from 'react';
import { InteractiveGooeyAuraHero } from '@/components/ui/gooey-aura-hero';

export function HeroMetaballStage() {
  return (
    <InteractiveGooeyAuraHero
      variant="cobalt-aura"
      blobCount={4}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'variant',
      type: "'cobalt-aura' | 'emerald-aura' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-aura'",
      description: 'Color palette for the metaballs and background canvas.',
    },
    {
      name: 'blobCount',
      type: 'number',
      defaultValue: '4',
      description: 'Number of interactive metaball orbs (2 to 6).',
    },
    {
      name: 'stdDeviation',
      type: 'number',
      defaultValue: '16',
      description: 'Gaussian blur radius controlling liquid surface-tension bridges.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized liquid chime on click pulse.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible with role="region", tabIndex={0}, and Enter/Space to trigger an outward aura pulse.',
    'Respects prefers-reduced-motion by pausing continuous orbital blob drift.',
  ],
  features: [
    'Per-instance scoped SVG feColorMatrix metaball filter via useId()',
    'Spring-damped pointer attraction and surface-tension bridging',
    'Configurable blob count, blur tension, and four theme variants',
    'Imperative handle: pulse() and reset()',
    'Native Web Audio API sine-oscillator liquid chime',
  ],
};

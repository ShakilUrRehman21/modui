import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/focus-card-grid/InteractiveFocusCardGrid.tsx?raw';
import rawCssCode from '../../components/ui/focus-card-grid/InteractiveFocusCardGrid.css?raw';

export const focusCardGridItem: ComponentRegistryItem = {
  id: 'focus-card-grid',
  slug: 'focus-card-grid',
  name: 'Interactive Focus Card Grid',
  description:
    'Multi-card showcase grid where hovering or focusing any card brings it into razor-sharp luminous elevation while smoothly dimming and blurring sibling cards.',
  category: '3D & Interactive Showcase',
  tags: [
    'cards',
    'focus',
    'blur',
    'showcase',
    'grid',
    'hover',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-07',
  updatedAt: '2026-12-07',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/focus-card-grid/InteractiveFocusCardGrid.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/focus-card-grid/InteractiveFocusCardGrid.tsx',
  installSnippet: `// 1. Copy InteractiveFocusCardGrid.tsx and InteractiveFocusCardGrid.css into your project:
import { InteractiveFocusCardGrid } from '@/components/ui/focus-card-grid';`,
  codeSnippet: `import React from 'react';
import { InteractiveFocusCardGrid } from '@/components/ui/focus-card-grid';

export function FeatureShowcase() {
  return (
    <InteractiveFocusCardGrid
      variant="cobalt-focus"
      blurAmount={2}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'items',
      type: 'FocusCardItem[]',
      defaultValue: 'DEFAULT_ITEMS',
      description: 'Array of card objects with id, kicker, title, description, and metric.',
    },
    {
      name: 'variant',
      type: "'cobalt-focus' | 'emerald-focus' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-focus'",
      description: 'Color theme for active card borders, glow, and metrics.',
    },
    {
      name: 'blurAmount',
      type: 'number',
      defaultValue: '2',
      description: 'Blur radius in pixels applied to sibling cards during focus.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized feedback on focus and selection.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact 2-card sizing for Explorer previews.',
    },
  ],
  accessibilityNotes: [
    'Each card supports keyboard Tab focus and Enter/Space selection with aria-pressed state.',
    'Respects prefers-reduced-motion by disabling blur, scale, and transition animations.',
  ],
  features: [
    'Sibling blur and opacity isolation on hover or keyboard focus',
    'Configurable blur intensity and four theme variants',
    'Controlled or uncontrolled card selection with onSelect callback',
    'Imperative handle: selectCard(id) and reset()',
    'Native Web Audio API tactile focus and click detents',
  ],
};

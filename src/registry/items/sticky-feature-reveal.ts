import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/sticky-feature-reveal/InteractiveStickyFeatureReveal.tsx?raw';
import rawCssCode from '../../components/ui/sticky-feature-reveal/InteractiveStickyFeatureReveal.css?raw';

export const stickyFeatureRevealItem: ComponentRegistryItem = {
  id: 'sticky-feature-reveal',
  slug: 'sticky-feature-reveal',
  name: 'Interactive Sticky Feature Reveal',
  description:
    'Split-pane interactive feature walkthrough with a ResizeObserver-tracked sliding rail indicator synced to a live visual showcase panel and Web Audio ticks.',
  category: '3D & Interactive Showcase',
  tags: [
    'walkthrough',
    'features',
    'sticky',
    'tabs',
    'showcase',
    'rail',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-10',
  updatedAt: '2026-12-10',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/sticky-feature-reveal/InteractiveStickyFeatureReveal.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/sticky-feature-reveal/InteractiveStickyFeatureReveal.tsx',
  installSnippet: `// 1. Copy InteractiveStickyFeatureReveal.tsx and InteractiveStickyFeatureReveal.css into your project:
import { InteractiveStickyFeatureReveal } from '@/components/ui/sticky-feature-reveal';`,
  codeSnippet: `import React from 'react';
import { InteractiveStickyFeatureReveal } from '@/components/ui/sticky-feature-reveal';

export function FeatureWalkthrough() {
  return (
    <InteractiveStickyFeatureReveal
      variant="cobalt-rail"
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'items',
      type: 'StickyFeatureItem[]',
      defaultValue: 'DEFAULT_ITEMS',
      description: 'Feature steps with id, kicker, title, description, and metric.',
    },
    {
      name: 'variant',
      type: "'cobalt-rail' | 'emerald-rail' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-rail'",
      description: 'Color theme for the active rail glow, kicker, and preview panel.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized detent on step switch.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact 2-step layout tailored for Explorer cards.',
    },
  ],
  accessibilityNotes: [
    'Implements role="tablist", role="tab", role="tabpanel", and Arrow key navigation.',
    'Respects prefers-reduced-motion by disabling indicator and opacity transitions.',
  ],
  features: [
    'Auto-measuring sliding rail indicator via useLayoutEffect and ResizeObserver',
    'Hover, click, and keyboard arrow step switching',
    'Responsive split-pane layout with compact Explorer preview mode',
    'Imperative handle: selectStep(index), next(), and reset()',
    'Native Web Audio API sine-oscillator step tick',
  ],
};

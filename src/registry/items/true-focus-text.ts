import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/true-focus-text/InteractiveTrueFocusText.tsx?raw';
import rawCssCode from '../../components/ui/true-focus-text/InteractiveTrueFocusText.css?raw';

export const trueFocusTextItem: ComponentRegistryItem = {
  id: 'true-focus-text',
  slug: 'true-focus-text',
  name: 'Interactive True Focus Text',
  description:
    'Corner-bracket focus reticle that glides smoothly between headline words on auto-cycle, hover, or keyboard navigation while softly blurring inactive terms.',
  category: 'Typography & Motion',
  tags: [
    'typography',
    'focus',
    'blur',
    'reticle',
    'hero',
    'hover',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-08',
  updatedAt: '2026-12-08',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/true-focus-text/InteractiveTrueFocusText.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/true-focus-text/InteractiveTrueFocusText.tsx',
  installSnippet: `// 1. Copy InteractiveTrueFocusText.tsx and InteractiveTrueFocusText.css into your project:
import { InteractiveTrueFocusText } from '@/components/ui/true-focus-text';`,
  codeSnippet: `import React from 'react';
import { InteractiveTrueFocusText } from '@/components/ui/true-focus-text';

export function HeroTrueFocus() {
  return (
    <InteractiveTrueFocusText
      words={['Ship', 'Tactile', 'React', 'Motion']}
      variant="cobalt-reticle"
      blurAmount={3.5}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'words',
      type: 'string[]',
      defaultValue: "['Ship', 'Tactile', 'React', 'Motion']",
      description: 'Words displayed in the focus sequence.',
    },
    {
      name: 'variant',
      type: "'cobalt-reticle' | 'emerald-lock' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-reticle'",
      description: 'Color theme for the reticle brackets and typography.',
    },
    {
      name: 'blurAmount',
      type: 'number',
      defaultValue: '3.5',
      description: 'Blur radius in pixels applied to inactive words.',
    },
    {
      name: 'cycleInterval',
      type: 'number',
      defaultValue: '1700',
      description: 'Auto-cycle interval in milliseconds (pauses on hover/focus).',
    },
    {
      name: 'manualMode',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Disable auto-cycling so reticle moves only on pointer/keyboard interaction.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized reticle lock-on tick.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact sizing for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Each word is keyboard-focusable with role="button", Left/Right arrow navigation, and Enter/Space lock.',
    'Respects prefers-reduced-motion by disabling blur filters and reticle transitions.',
  ],
  features: [
    'Auto-sizing corner-bracket reticle tracked via useLayoutEffect and ResizeObserver',
    'Smooth cubic-bezier reticle glide with inactive-word blur isolation',
    'Auto-cycle with instant hover/focus pause and optional manual mode',
    'Imperative handle: focusIndex(index), next(), and reset()',
    'Native Web Audio API reticle lock-on tick',
  ],
};

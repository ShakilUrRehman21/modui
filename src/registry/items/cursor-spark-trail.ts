import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/cursor-spark-trail/InteractiveCursorSparkTrail.tsx?raw';
import rawCssCode from '../../components/ui/cursor-spark-trail/InteractiveCursorSparkTrail.css?raw';

export const cursorSparkTrailItem: ComponentRegistryItem = {
  id: 'cursor-spark-trail',
  slug: 'cursor-spark-trail',
  name: 'Interactive Cursor Spark Trail',
  description:
    'Interactive pointer-velocity vector ribbon canvas combined with shockwave rings and radial geometric spark bursts at exact mouse-click coordinates, plus Web Audio crystalline pop haptics.',
  category: '3D & Interactive Showcase',
  tags: [
    'cursor',
    'mouse',
    'click',
    'spark',
    'trail',
    'ribbon',
    'canvas',
    'particles',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-01',
  updatedAt: '2026-12-01',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/cursor-spark-trail/InteractiveCursorSparkTrail.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/cursor-spark-trail/InteractiveCursorSparkTrail.tsx',
  installSnippet: `// 1. Copy InteractiveCursorSparkTrail.tsx and InteractiveCursorSparkTrail.css into your project:
import { InteractiveCursorSparkTrail } from '@/components/ui/cursor-spark-trail';`,
  codeSnippet: `import React, { useRef } from 'react';
import {
  InteractiveCursorSparkTrail,
  type InteractiveCursorSparkTrailHandle,
} from '@/components/ui/cursor-spark-trail';

export function CursorPlayground() {
  const ref = useRef<InteractiveCursorSparkTrailHandle>(null);

  return (
    <InteractiveCursorSparkTrail
      ref={ref}
      variant="prism-cyan"
      sparkCount={12}
      ringCount={2}
      trailWidth={3}
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    { name: 'children', type: 'React.ReactNode', description: 'Optional content rendered inside the interactive surface.' },
    { name: 'variant', type: "'monochrome' | 'prism-cyan' | 'solar-amber' | 'violet-pulse'", defaultValue: "'monochrome'", description: 'Color palette for the ribbon trail, shockwave rings, and sparks.' },
    { name: 'sparkCount', type: 'number', defaultValue: '10', description: 'Number of radial sparks spawned per click.' },
    { name: 'ringCount', type: 'number', defaultValue: '2', description: 'Number of concentric shockwave rings per click.' },
    { name: 'trailWidth', type: 'number', defaultValue: '3', description: 'Maximum stroke width of the pointer ribbon trail.' },
    { name: 'enableTrail', type: 'boolean', defaultValue: 'true', description: 'Toggle the pointer-velocity ribbon trail.' },
    { name: 'enableSpark', type: 'boolean', defaultValue: 'true', description: 'Toggle the click shockwave & spark burst.' },
    { name: 'soundEnabled', type: 'boolean', defaultValue: 'true', description: 'Enable Web Audio crystalline pop on click.' },
    { name: 'compact', type: 'boolean', defaultValue: 'false', description: 'Compact height for card previews.' },
  ],
  accessibilityNotes: [
    'Canvas overlay uses pointer-events: none and aria-hidden="true".',
    'Respects prefers-reduced-motion by accelerating decay.',
  ],
  features: [
    '60fps HTML5 Canvas pointer-velocity vector ribbon trail',
    'Concentric shockwave rings and radial geometric spark bursts at exact click coordinates',
    'Four color variants: monochrome, prism-cyan, solar-amber, violet-pulse',
    'Native Web Audio API crystalline pop haptics on click',
    'Imperative handle: triggerBurst(x?, y?) and clearTrail()',
    'Zero external style or audio dependencies',
  ],
};

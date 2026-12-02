import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/kinetic-border-card/InteractiveKineticBorderCard.tsx?raw';
import rawCssCode from '../../components/ui/kinetic-border-card/InteractiveKineticBorderCard.css?raw';

export const kineticBorderCardItem: ComponentRegistryItem = {
  id: 'kinetic-border-card',
  slug: 'kinetic-border-card',
  name: 'Interactive Kinetic Border Card',
  description:
    'Linear-inspired feature card with a pointer-tracking luminous border trace, subtle inner radial illumination, 3D micro-tilt, and Web Audio crystalline click chimes.',
  category: '3D & Interactive Showcase',
  tags: [
    'card',
    'border',
    'spotlight',
    'kinetic',
    'linear',
    'glow',
    'tilt',
    'hover',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-02',
  updatedAt: '2026-12-02',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/kinetic-border-card/InteractiveKineticBorderCard.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/kinetic-border-card/InteractiveKineticBorderCard.tsx',
  installSnippet: `// 1. Copy InteractiveKineticBorderCard.tsx and InteractiveKineticBorderCard.css into your project:
import { InteractiveKineticBorderCard } from '@/components/ui/kinetic-border-card';`,
  codeSnippet: `import React, { useRef } from 'react';
import {
  InteractiveKineticBorderCard,
  type InteractiveKineticBorderCardHandle,
} from '@/components/ui/kinetic-border-card';

export function FeatureCard() {
  const cardRef = useRef<InteractiveKineticBorderCardHandle>(null);

  return (
    <InteractiveKineticBorderCard
      ref={cardRef}
      variant="indigo-prism"
      badge="Edge Runtime"
      title="Zero-Latency Routing"
      glowRadius={180}
      tiltEnabled
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    { name: 'badge', type: 'React.ReactNode', defaultValue: "'Edge Runtime'", description: 'Small uppercase eyebrow label.' },
    { name: 'title', type: 'React.ReactNode', defaultValue: "'Zero-Latency Routing'", description: 'Primary card heading.' },
    { name: 'description', type: 'React.ReactNode', description: 'Supporting body text (hidden in compact mode).' },
    { name: 'footer', type: 'React.ReactNode', description: 'Optional footer caption.' },
    { name: 'children', type: 'React.ReactNode', description: 'Custom inner content replacing default layout.' },
    { name: 'variant', type: "'obsidian-silver' | 'indigo-prism' | 'emerald-edge' | 'amber-flare'", defaultValue: "'obsidian-silver'", description: 'Color theme for the border trace and inner spotlight.' },
    { name: 'glowRadius', type: 'number', defaultValue: '180', description: 'Radius of the pointer-tracking radial glow in pixels.' },
    { name: 'tiltEnabled', type: 'boolean', defaultValue: 'true', description: 'Enable subtle 3D perspective tilt on hover.' },
    { name: 'soundEnabled', type: 'boolean', defaultValue: 'true', description: 'Enable Web Audio chime on click or pulse.' },
    { name: 'compact', type: 'boolean', defaultValue: 'false', description: 'Compact sizing for grid previews.' },
  ],
  accessibilityNotes: [
    'Focusable via tabIndex={0} with :focus-visible outline.',
    'Decorative trace and spotlight layers use aria-hidden="true".',
    'Respects prefers-reduced-motion.',
  ],
  features: [
    'Pointer-tracked radial gradient border trace',
    'Synchronized inner radial illumination',
    'Optional 3D perspective micro-tilt',
    'Four color themes with full light and dark mode contrast',
    'Imperative handle: focus() and pulseBorder()',
    'Native Web Audio API chime haptics',
  ],
};

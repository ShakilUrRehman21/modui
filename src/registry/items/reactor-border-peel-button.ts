import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/reactor-border-peel-button/ReactorBorderPeelButton.tsx?raw';
import rawCssCode from '../../components/ui/reactor-border-peel-button/ReactorBorderPeelButton.css?raw';

export const reactorBorderPeelButtonItem: ComponentRegistryItem = {
  id: 'reactor-border-peel-button',
  slug: 'reactor-border-peel-button',
  name: 'Reactor Border Peel Button',
  description:
    'Modern CTA button with decorative corner brackets that peel outward with spring physics on hover to reveal a chromatic glowing frame underneath, 3D magnetic cursor tilt, and Web Audio metallic split haptics.',
  category: 'Buttons and Actions',
  tags: [
    'button',
    'cta',
    'border-peel',
    'reactor',
    'corners',
    'spring',
    'magnetic',
    'glow',
    'haptics',
    'awwwards',
  ],
  status: 'published',
  publishedAt: '2026-11-30',
  updatedAt: '2026-11-30',
  version: '1.0.0',
  sourceLocation: 'src/components/ui/reactor-border-peel-button/ReactorBorderPeelButton.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/reactor-border-peel-button/ReactorBorderPeelButton.tsx',
  installSnippet: `// 1. Copy ReactorBorderPeelButton.tsx and ReactorBorderPeelButton.css into your project:
import { ReactorBorderPeelButton } from '@/components/ui/reactor-border-peel-button';`,
  codeSnippet: `import React, { useRef } from 'react';
import {
  ReactorBorderPeelButton,
  type ReactorBorderPeelButtonHandle,
} from '@/components/ui/reactor-border-peel-button';

export function HeroCTA() {
  const btnRef = useRef<ReactorBorderPeelButtonHandle>(null);

  return (
    <ReactorBorderPeelButton
      ref={btnRef}
      variant="chromatic-split"
      size="lg"
      peelDistance={8}
      magnetic
      soundEnabled
      onClick={() => console.log('clicked')}
    >
      Get Started
    </ReactorBorderPeelButton>
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    { name: 'children', type: 'React.ReactNode', defaultValue: "'Explore Components'", description: 'Button label content.' },
    { name: 'icon', type: 'React.ReactNode', description: 'Optional leading icon.' },
    { name: 'trailingIcon', type: 'React.ReactNode', defaultValue: '<ArrowUpRight />', description: 'Optional trailing icon, defaults to an arrow.' },
    { name: 'variant', type: "'chromatic-split' | 'neon-ice' | 'solar-fracture' | 'phantom-edges'", defaultValue: "'chromatic-split'", description: 'Color theme controlling corner bracket and glow colors.' },
    { name: 'size', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Button size preset.' },
    { name: 'peelDistance', type: 'number', defaultValue: '6', description: 'How far corner brackets peel outward in pixels.' },
    { name: 'magnetic', type: 'boolean', defaultValue: 'true', description: 'Enable 3D magnetic cursor tilt on hover.' },
    { name: 'glowIntensity', type: 'number', defaultValue: '1', description: 'Background glow intensity multiplier (0-2).' },
    { name: 'soundEnabled', type: 'boolean', defaultValue: 'true', description: 'Enable Web Audio metallic peel and click haptics.' },
    { name: 'compact', type: 'boolean', defaultValue: 'false', description: 'Compact sizing for tight layouts.' },
    { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disable the button.' },
  ],
  accessibilityNotes: [
    'Uses native <button> element with full keyboard support.',
    'Focus-visible outline rendered for keyboard navigation.',
    'Corner decorations are aria-hidden.',
    'Respects prefers-reduced-motion by disabling all transitions.',
    'Disabled state uses pointer-events: none and opacity reduction.',
  ],
  features: [
    'Four corner brackets that peel outward with spring-physics cubic-bezier on hover',
    'Chromatic gradient background glow revealed beneath the peeled frame',
    '3D magnetic cursor-reactive tilt with perspective transform',
    'Four distinct color variants: chromatic-split, neon-ice, solar-fracture, phantom-edges',
    'Three size presets plus compact mode',
    'Configurable peel distance and glow intensity via CSS custom properties',
    'Web Audio API metallic split sound on peel and tonal click on press',
    'Imperative handle: focus() and triggerPeel()',
    'Zero external style dependencies — pure CSS custom properties',
    'Zero external audio assets — native Web Audio oscillators',
    'prefers-reduced-motion support',
  ],
};

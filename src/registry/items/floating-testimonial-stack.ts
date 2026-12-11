import type { ComponentRegistryItem } from '../types';
import rawSourceCode from '../../components/ui/floating-testimonial-stack/InteractiveFloatingTestimonialStack.tsx?raw';
import rawCssCode from '../../components/ui/floating-testimonial-stack/InteractiveFloatingTestimonialStack.css?raw';

export const floatingTestimonialStackItem: ComponentRegistryItem = {
  id: 'floating-testimonial-stack',
  slug: 'floating-testimonial-stack',
  name: 'Interactive Floating Testimonial Stack',
  description:
    'Spring-fanned portrait card deck paired with synchronized customer quotes, role attribution, optional hover-pausing autoplay, and Web Audio card-flip detents.',
  category: '3D & Interactive Showcase',
  tags: [
    'testimonials',
    'social-proof',
    'card-stack',
    'deck',
    'showcase',
    'carousel',
    'motion',
    'haptics',
  ],
  status: 'published',
  publishedAt: '2026-12-11',
  updatedAt: '2026-12-11',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/floating-testimonial-stack/InteractiveFloatingTestimonialStack.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/floating-testimonial-stack/InteractiveFloatingTestimonialStack.tsx',
  installSnippet: `// 1. Copy InteractiveFloatingTestimonialStack.tsx and InteractiveFloatingTestimonialStack.css into your project:
import { InteractiveFloatingTestimonialStack } from '@/components/ui/floating-testimonial-stack';`,
  codeSnippet: `import React from 'react';
import { InteractiveFloatingTestimonialStack } from '@/components/ui/floating-testimonial-stack';

export function CustomerProofSection() {
  return (
    <InteractiveFloatingTestimonialStack
      variant="cobalt-deck"
      autoplay
      soundEnabled
    />
  );
}`,
  rawSourceCode,
  rawCssCode,
  propsDoc: [
    {
      name: 'items',
      type: 'TestimonialStackItem[]',
      defaultValue: 'DEFAULT_ITEMS',
      description: 'Testimonial items with id, name, role, company, initials, and quote.',
    },
    {
      name: 'variant',
      type: "'cobalt-deck' | 'emerald-deck' | 'obsidian-silver' | 'porcelain-ink'",
      defaultValue: "'cobalt-deck'",
      description: 'Color theme for portrait deck cards and accents.',
    },
    {
      name: 'autoplay',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Enable automatic rotation (pauses on hover or focus).',
    },
    {
      name: 'autoplayInterval',
      type: 'number',
      defaultValue: '4500',
      description: 'Rotation interval in milliseconds when autoplay is enabled.',
    },
    {
      name: 'soundEnabled',
      type: 'boolean',
      defaultValue: 'true',
      description: 'Enable Web Audio synthesized card-flip detent.',
    },
    {
      name: 'compact',
      type: 'boolean',
      defaultValue: 'false',
      description: 'Compact layout tuned for Explorer card previews.',
    },
  ],
  accessibilityNotes: [
    'Keyboard accessible deck with Left/Right arrow navigation, Enter/Space cycling, and explicit Previous/Next buttons.',
    'Respects prefers-reduced-motion by disabling card stack rotation and transition animations.',
  ],
  features: [
    'Spring-fanned multi-card portrait stack with depth scaling and rotation',
    'Synchronized quote and attribution panel with hover-pausing autoplay',
    'Four CSS custom-property variants for light and dark themes',
    'Imperative handle: next(), prev(), and goTo(index)',
    'Native Web Audio API triangle-oscillator card-flip detent',
  ],
};

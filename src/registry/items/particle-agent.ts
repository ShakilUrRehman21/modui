import type { ComponentRegistryItem } from '../types';

export const particleAgentItem: ComponentRegistryItem = {
  id: 'particle-agent',
  slug: 'particle-agent',
  name: 'Particle Agent',
  description:
    'Faceless 3D WebGL particle bust (~70k dust grains) that communicates 12 AI agent states through rim-lit shading, articulated head pose, cursor tracking, and smooth cross-faded light patterns.',
  category: '3D & WebGL',
  tags: [
    'ai',
    'agent',
    'webgl',
    'particles',
    'point-cloud',
    'bust',
    'zero-deps',
  ],
  status: 'published',
  publishedAt: '2027-01-02',
  updatedAt: '2027-01-02',
  version: '1.0.0',
  sourceLocation:
    'src/components/ui/particle-agent/InteractiveParticleAgent.tsx',
  githubUrl:
    'https://github.com/ShakilUrRehman21/modui/blob/main/src/components/ui/particle-agent/InteractiveParticleAgent.tsx',
  installSnippet: `// Copy src/components/ui/particle-agent/ into your project (zero external dependencies):
import { InteractiveParticleAgent } from '@/components/ui/particle-agent';`,
  codeSnippet: `import React from 'react';
import { InteractiveParticleAgent } from '@/components/ui/particle-agent';

export function AgentStage() {
  return (
    <div style={{ width: '100%', height: '560px', background: '#050507' }}>
      <InteractiveParticleAgent state="thinking" followCursor />
    </div>
  );
}`,
  rawSourceCode: '',
  rawCssCode: '',
  propsDoc: [
    {
      name: 'state',
      type: 'ParticleAgentState',
      defaultValue: "'idle'",
      description:
        "One of 12 smoothly cross-faded states: 'idle' | 'listening' | 'thinking' | 'voice' | 'research' | 'review' | 'analyse' | 'reading' | 'speaking' | 'streaming' | 'error' | 'asleep'.",
    },
    {
      name: 'level',
      type: 'number',
      defaultValue: 'undefined',
      description:
        'Normalized loudness (0–1) driving the acoustic waves in voice state. Leave undefined for synthesized speech cadence.',
    },
    {
      name: 'followCursor',
      type: 'boolean',
      defaultValue: 'true',
      description:
        'Tracks cursor movement with subtle head/torso turn and grain repulsion while idle.',
    },
    {
      name: 'lightMode',
      type: 'boolean',
      defaultValue: 'false',
      description:
        'Switches particle shading between luminous dust (dark backgrounds) and slate/cobalt ink (light backgrounds).',
    },
  ],
  accessibilityNotes: [
    'Provides an accessible role="img" label reflecting the current AI agent state.',
    'Reads prefers-reduced-motion via useSyncExternalStore and renders settled frames with no continuous loop when reduced motion is enabled.',
    'Pauses WebGL rendering via IntersectionObserver when scrolled offscreen.',
  ],
  features: [
    'Up to 70,400 WebGL dust grains assembled via per-particle springs into an area-weighted parametric bust',
    '12 expressive cross-faded states: idle, listening, thinking, voice, research, review, analyse, reading, speaking, streaming, error, asleep',
    'Dedicated almond eye-slit particles that open, blink, and track horizontally during reading state',
    'Glossy Fresnel rim-lit silhouette with jaw bounce light, hem fade, and zero 3D library dependencies',
    'Theme-aware ink/luminance shading and imperative pulse() / ripple() ref actions',
  ],
};

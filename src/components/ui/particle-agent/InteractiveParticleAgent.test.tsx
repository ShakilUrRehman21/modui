import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  createSeededRandom,
  generateBustCloud,
  generateEyeCloud,
  sampleBustSection,
} from './bustGeometry';
import {
  InteractiveParticleAgent,
  PARTICLE_AGENT_STATES,
} from './InteractiveParticleAgent';

describe('bustGeometry', () => {
  it('generates deterministic seeded values', () => {
    const a = createSeededRandom(42);
    const b = createSeededRandom(42);
    expect(a()).toBe(b());
    expect(a()).toBe(b());
  });

  it('produces valid normalized bust and eye clouds', () => {
    const bust = generateBustCloud(120);
    expect(bust.positions.length).toBe(360);
    expect(bust.normals.length).toBe(360);

    const nLen = Math.hypot(bust.normals[0], bust.normals[1], bust.normals[2]);
    expect(nLen).toBeCloseTo(1, 3);

    const eyes = generateEyeCloud(40);
    expect(eyes.positions.length).toBe(120);

    const shoulder = sampleBustSection(-0.6);
    const head = sampleBustSection(0.5);
    expect(shoulder.rx).toBeGreaterThan(head.rx);
  });
});

describe('InteractiveParticleAgent', () => {
  it('exposes all 12 agent states and accessible role', () => {
    expect(PARTICLE_AGENT_STATES.length).toBe(12);
    render(<InteractiveParticleAgent state="thinking" />);
    expect(
      screen.getByRole('img', { name: /particle ai agent figure in thinking state/i })
    ).toBeInTheDocument();
  });
});

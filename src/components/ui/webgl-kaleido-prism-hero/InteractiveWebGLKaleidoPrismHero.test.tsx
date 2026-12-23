import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLKaleidoPrismHero,
  type InteractiveWebGLKaleidoPrismHeroHandle,
} from './InteractiveWebGLKaleidoPrismHero';

beforeEach(() => {
  const mockAudioContext = {
    currentTime: 0,
    state: 'running',
    resume: () => Promise.resolve(),
    createOscillator: () => ({
      type: 'triangle',
      frequency: {
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
      },
      connect: () => {},
      start: () => {},
      stop: () => {},
    }),
    createGain: () => ({
      gain: {
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {},
      },
      connect: () => {},
    }),
    destination: {},
  };

  window.AudioContext = function () {
    return mockAudioContext;
  } as unknown as typeof AudioContext;

  HTMLCanvasElement.prototype.getContext = vi.fn(() => null);
});

describe('InteractiveWebGLKaleidoPrismHero', () => {
  it('renders accessible button stage, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLKaleidoPrismHero />);
    expect(
      screen.getByRole('button', {
        name: /Interactive WebGL Kaleido Prism Hero/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Symmetry engineered for impact/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLKaleidoPrismHero variant="emerald-facet" compact />
    );
    const root = container.querySelector('.webgl-kaleido-prism-hero')!;
    expect(root.classList.contains('wkp--emerald-facet')).toBe(true);
    expect(root.classList.contains('wkp--compact')).toBe(true);
  });

  it('handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLKaleidoPrismHero
        ctaLabel="Launch Studio"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Launch Studio' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard pulse, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLKaleidoPrismHeroHandle>();
    const { container } = render(
      <InteractiveWebGLKaleidoPrismHero ref={ref} soundEnabled />
    );
    const stage = screen.getByRole('button', {
      name: /Interactive WebGL Kaleido Prism Hero/i,
    });
    const root = container.querySelector('.webgl-kaleido-prism-hero')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(stage);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(stage, { key: 'Enter' });

    act(() => {
      ref.current?.triggerSymmetryPulse();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

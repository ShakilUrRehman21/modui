import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLOpticalCausticsHero,
  type InteractiveWebGLOpticalCausticsHeroHandle,
} from './InteractiveWebGLOpticalCausticsHero';

beforeEach(() => {
  const mockAudioContext = {
    currentTime: 0,
    state: 'running',
    resume: () => Promise.resolve(),
    createOscillator: () => ({
      type: 'sine',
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

describe('InteractiveWebGLOpticalCausticsHero', () => {
  it('renders accessible button stage, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLOpticalCausticsHero />);
    expect(
      screen.getByRole('button', {
        name: /Interactive WebGL Optical Caustics Hero/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Fluid clarity in every interaction/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLOpticalCausticsHero variant="emerald-lagoon" compact />
    );
    const root = container.querySelector('.webgl-optical-caustics-hero')!;
    expect(root.classList.contains('woc--emerald-lagoon')).toBe(true);
    expect(root.classList.contains('woc--compact')).toBe(true);
  });

  it('handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLOpticalCausticsHero
        ctaLabel="Get Started"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Get Started' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard surge, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLOpticalCausticsHeroHandle>();
    const { container } = render(
      <InteractiveWebGLOpticalCausticsHero ref={ref} soundEnabled />
    );
    const stage = screen.getByRole('button', {
      name: /Interactive WebGL Optical Caustics Hero/i,
    });
    const root = container.querySelector('.webgl-optical-caustics-hero')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(stage);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(stage, { key: 'Enter' });

    act(() => {
      ref.current?.triggerCausticSurge();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

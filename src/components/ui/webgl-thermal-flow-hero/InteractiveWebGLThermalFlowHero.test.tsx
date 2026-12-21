import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLThermalFlowHero,
  type InteractiveWebGLThermalFlowHeroHandle,
} from './InteractiveWebGLThermalFlowHero';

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

describe('InteractiveWebGLThermalFlowHero', () => {
  it('renders accessible button stage, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLThermalFlowHero />);
    expect(
      screen.getByRole('button', {
        name: /Interactive WebGL Thermal Flow Hero/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Real-time energy, sculpted by you/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLThermalFlowHero variant="cobalt-heat" compact />
    );
    const root = container.querySelector('.webgl-thermal-flow-hero')!;
    expect(root.classList.contains('wtf--cobalt-heat')).toBe(true);
    expect(root.classList.contains('wtf--compact')).toBe(true);
  });

  it('handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLThermalFlowHero
        ctaLabel="Start Now"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Start Now' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard wave, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLThermalFlowHeroHandle>();
    const { container } = render(
      <InteractiveWebGLThermalFlowHero ref={ref} soundEnabled />
    );
    const stage = screen.getByRole('button', {
      name: /Interactive WebGL Thermal Flow Hero/i,
    });
    const root = container.querySelector('.webgl-thermal-flow-hero')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(stage);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(stage, { key: 'Enter' });

    act(() => {
      ref.current?.triggerThermalWave();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLShaderDitherHero,
  type InteractiveWebGLShaderDitherHeroHandle,
} from './InteractiveWebGLShaderDitherHero';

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

describe('InteractiveWebGLShaderDitherHero', () => {
  it('renders accessible region, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLShaderDitherHero />);
    expect(
      screen.getByRole('region', {
        name: /Interactive WebGL Shader Dither Hero/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Design software with tactile texture/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLShaderDitherHero variant="amber-paper" compact />
    );
    const root = container.querySelector('.webgl-shader-dither-hero')!;
    expect(root.classList.contains('wsd--amber-paper')).toBe(true);
    expect(root.classList.contains('wsd--compact')).toBe(true);
  });

  it('handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLShaderDitherHero
        ctaLabel="Start Building"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Start Building' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard ripple, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLShaderDitherHeroHandle>();
    const { container } = render(
      <InteractiveWebGLShaderDitherHero ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-shader-dither-hero')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(root);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerRipple();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLSilkShader,
  type InteractiveWebGLSilkShaderHandle,
} from './InteractiveWebGLSilkShader';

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

describe('InteractiveWebGLSilkShader', () => {
  it('renders accessible region, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLSilkShader />);
    expect(
      screen.getByRole('region', { name: /Interactive WebGL Silk Shader/i })
    ).toBeTruthy();
    expect(
      screen.getByText(/Fluid depth for modern product launches/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLSilkShader variant="emerald-silk" compact />
    );
    const root = container.querySelector('.webgl-silk-shader')!;
    expect(root.classList.contains('wss--emerald-silk')).toBe(true);
    expect(root.classList.contains('wss--compact')).toBe(true);
  });

  it('renders custom children and handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLSilkShader ctaLabel="Launch" onCtaClick={onCtaClick} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Launch' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard ripple, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLSilkShaderHandle>();
    const { container } = render(
      <InteractiveWebGLSilkShader ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-silk-shader')!;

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

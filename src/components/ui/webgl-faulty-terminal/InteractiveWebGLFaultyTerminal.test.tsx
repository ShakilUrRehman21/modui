import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLFaultyTerminal,
  type InteractiveWebGLFaultyTerminalHandle,
} from './InteractiveWebGLFaultyTerminal';

beforeEach(() => {
  const mockAudioContext = {
    currentTime: 0,
    state: 'running',
    resume: () => Promise.resolve(),
    createOscillator: () => ({
      type: 'sawtooth',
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

describe('InteractiveWebGLFaultyTerminal', () => {
  it('renders accessible button stage, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLFaultyTerminal />);
    expect(
      screen.getByRole('button', {
        name: /Interactive WebGL Faulty Terminal/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Built for developer infrastructure/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLFaultyTerminal variant="cobalt-crt" compact />
    );
    const root = container.querySelector('.webgl-faulty-terminal')!;
    expect(root.classList.contains('wft--cobalt-crt')).toBe(true);
    expect(root.classList.contains('wft--compact')).toBe(true);
  });

  it('handles CTA click', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLFaultyTerminal
        ctaLabel="Launch CLI"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Launch CLI' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard glitch, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLFaultyTerminalHandle>();
    const { container } = render(
      <InteractiveWebGLFaultyTerminal ref={ref} soundEnabled />
    );
    const stage = screen.getByRole('button', {
      name: /Interactive WebGL Faulty Terminal/i,
    });
    const root = container.querySelector('.webgl-faulty-terminal')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(stage);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(stage, { key: 'Enter' });

    act(() => {
      ref.current?.triggerGlitch();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

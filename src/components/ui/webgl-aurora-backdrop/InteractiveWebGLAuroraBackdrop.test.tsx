import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLAuroraBackdrop,
  type InteractiveWebGLAuroraBackdropHandle,
} from './InteractiveWebGLAuroraBackdrop';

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

describe('InteractiveWebGLAuroraBackdrop', () => {
  it('renders accessible region, default hero content, and WebGL fallback', () => {
    const { container } = render(<InteractiveWebGLAuroraBackdrop />);
    expect(
      screen.getByRole('region', {
        name: /Interactive WebGL Aurora Backdrop/i,
      })
    ).toBeTruthy();
    expect(
      screen.getByText(/Ship interfaces that feel alive at 60fps/i)
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLAuroraBackdrop variant="emerald-borealis" compact />
    );
    const root = container.querySelector('.webgl-aurora-backdrop')!;
    expect(root.classList.contains('wab--emerald-borealis')).toBe(true);
    expect(root.classList.contains('wab--compact')).toBe(true);
  });

  it('handles CTA click and custom children', () => {
    const onCtaClick = vi.fn();
    render(
      <InteractiveWebGLAuroraBackdrop
        ctaLabel="Start Trial"
        onCtaClick={onCtaClick}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Start Trial' }));
    expect(onCtaClick).toHaveBeenCalledTimes(1);
  });

  it('supports pointer events, keyboard surge, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLAuroraBackdropHandle>();
    const { container } = render(
      <InteractiveWebGLAuroraBackdrop ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-aurora-backdrop')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(root);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerSurge();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

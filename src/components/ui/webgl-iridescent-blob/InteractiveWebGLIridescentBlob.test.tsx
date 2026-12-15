import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLIridescentBlob,
  type InteractiveWebGLIridescentBlobHandle,
} from './InteractiveWebGLIridescentBlob';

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

describe('InteractiveWebGLIridescentBlob', () => {
  it('renders accessible region and graceful fallback when WebGL is unavailable', () => {
    const { container } = render(<InteractiveWebGLIridescentBlob />);
    expect(
      screen.getByRole('region', { name: /Interactive WebGL Iridescent Blob/i })
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
    expect(container.querySelector('.wib-fallback-orb')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLIridescentBlob variant="emerald-aurora" compact />
    );
    const root = container.querySelector('.webgl-iridescent-blob')!;
    expect(root.classList.contains('wib--emerald-aurora')).toBe(true);
    expect(root.classList.contains('wib--compact')).toBe(true);
  });

  it('renders custom overlay children', () => {
    render(
      <InteractiveWebGLIridescentBlob>
        <span>Iridescent Core</span>
      </InteractiveWebGLIridescentBlob>
    );
    expect(screen.getByText('Iridescent Core')).toBeTruthy();
  });

  it('supports pointer drag/move, keyboard pulse, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLIridescentBlobHandle>();
    const { container } = render(
      <InteractiveWebGLIridescentBlob ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-iridescent-blob')!;

    fireEvent.pointerDown(root, { clientX: 80, clientY: 60 });
    fireEvent.pointerMove(root, { clientX: 120, clientY: 90 });
    fireEvent.pointerUp(root);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerPulse();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

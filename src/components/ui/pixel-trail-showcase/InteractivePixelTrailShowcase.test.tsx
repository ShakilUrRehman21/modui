import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractivePixelTrailShowcase,
  type InteractivePixelTrailShowcaseHandle,
} from './InteractivePixelTrailShowcase';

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

  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: '',
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe('InteractivePixelTrailShowcase', () => {
  it('renders accessible region and canvas', () => {
    const { container } = render(<InteractivePixelTrailShowcase />);
    expect(
      screen.getByRole('region', { name: /Interactive Pixel Trail Showcase/i })
    ).toBeTruthy();
    expect(container.querySelector('canvas.pts-canvas')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractivePixelTrailShowcase variant="emerald-matrix" compact />
    );
    const root = container.querySelector('.pixel-trail-showcase')!;
    expect(root.classList.contains('pts--emerald-matrix')).toBe(true);
    expect(root.classList.contains('pts--compact')).toBe(true);
  });

  it('renders custom children overlay', () => {
    render(
      <InteractivePixelTrailShowcase>
        <span>Custom Trail Title</span>
      </InteractivePixelTrailShowcase>
    );
    expect(screen.getByText('Custom Trail Title')).toBeTruthy();
  });

  it('supports pointer events, keyboard burst, and imperative handle', () => {
    const ref = createRef<InteractivePixelTrailShowcaseHandle>();
    const { container } = render(
      <InteractivePixelTrailShowcase ref={ref} soundEnabled />
    );
    const root = container.querySelector('.pixel-trail-showcase')!;

    fireEvent.pointerMove(root, { clientX: 60, clientY: 50 });
    fireEvent.click(root, { clientX: 60, clientY: 50 });
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerBurst(100, 80);
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

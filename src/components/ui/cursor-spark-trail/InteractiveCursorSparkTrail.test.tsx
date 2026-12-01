import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveCursorSparkTrail,
  type InteractiveCursorSparkTrailHandle,
} from './InteractiveCursorSparkTrail';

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
});

describe('InteractiveCursorSparkTrail', () => {
  it('renders default placeholder content', () => {
    render(<InteractiveCursorSparkTrail />);
    expect(screen.getByText(/move & click anywhere/i)).toBeTruthy();
  });

  it('renders custom children', () => {
    render(
      <InteractiveCursorSparkTrail>
        <span>Custom Canvas</span>
      </InteractiveCursorSparkTrail>
    );
    expect(screen.getByText('Custom Canvas')).toBeTruthy();
  });

  it('renders a canvas overlay', () => {
    const { container } = render(<InteractiveCursorSparkTrail />);
    expect(container.querySelector('canvas.cursor-spark-trail-canvas')).toBeTruthy();
  });

  it('applies variant class', () => {
    const { container } = render(<InteractiveCursorSparkTrail variant="prism-cyan" />);
    expect(container.querySelector('.cursor-spark-variant-prism-cyan')).toBeTruthy();
  });

  it('applies compact class', () => {
    const { container } = render(<InteractiveCursorSparkTrail compact />);
    expect(container.querySelector('.cursor-spark-compact')).toBeTruthy();
  });

  it('handles pointerMove and pointerDown events', () => {
    const onMove = vi.fn();
    const onDown = vi.fn();
    const { container } = render(
      <InteractiveCursorSparkTrail onPointerMove={onMove} onPointerDown={onDown} />
    );
    const surface = container.querySelector('.cursor-spark-trail-surface')!;
    fireEvent.pointerMove(surface, { clientX: 40, clientY: 50 });
    fireEvent.pointerDown(surface, { clientX: 40, clientY: 50 });
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onDown).toHaveBeenCalledTimes(1);
  });

  it('exposes triggerBurst and clearTrail via imperative handle', () => {
    const ref = createRef<InteractiveCursorSparkTrailHandle>();
    render(<InteractiveCursorSparkTrail ref={ref} />);
    expect(() => {
      act(() => {
        ref.current?.triggerBurst(50, 50);
        ref.current?.clearTrail();
      });
    }).not.toThrow();
  });
});

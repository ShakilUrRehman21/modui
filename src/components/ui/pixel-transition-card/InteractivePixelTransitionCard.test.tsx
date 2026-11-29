import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractivePixelTransitionCard,
  type InteractivePixelTransitionCardHandle,
} from './InteractivePixelTransitionCard';

beforeEach(() => {
  vi.useFakeTimers();
  const mockAudioContext = {
    currentTime: 0,
    state: 'running',
    resume: () => Promise.resolve(),
    createOscillator: () => ({
      type: 'triangle',
      frequency: { setValueAtTime: () => {} },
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

afterEach(() => {
  vi.useRealTimers();
});

describe('InteractivePixelTransitionCard', () => {
  it('renders front artwork, title, and pixel grid cells', () => {
    const { container } = render(<InteractivePixelTransitionCard gridSize={6} />);
    expect(screen.getByRole('button', { name: /Chromatic Mesh Study/i })).toBeInTheDocument();
    expect(container.querySelectorAll('.pix-cell')).toHaveLength(36);
  });

  it('transitions to revealed back face on click and fires onTransitionChange', () => {
    const onChange = vi.fn();
    render(
      <InteractivePixelTransitionCard
        trigger="click"
        stepDurationMs={200}
        onTransitionChange={onChange}
      />
    );

    const card = screen.getByRole('button', { name: /Chromatic Mesh Study/i });
    expect(card).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(card);
    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(card).toHaveAttribute('aria-pressed', 'true');
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByText('Zero-Runtime CSS Mosaic')).toBeInTheDocument();
  });

  it('supports hover trigger and keyboard Enter/Space toggle', () => {
    render(<InteractivePixelTransitionCard trigger="hover" stepDurationMs={200} />);
    const card = screen.getByRole('button');

    fireEvent.mouseEnter(card);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(card).toHaveAttribute('aria-pressed', 'true');

    fireEvent.mouseLeave(card);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(card).toHaveAttribute('aria-pressed', 'false');

    fireEvent.keyDown(card, { key: 'Enter' });
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(card).toHaveAttribute('aria-pressed', 'true');
  });

  it('exposes imperative handle methods via ref', () => {
    const ref = createRef<InteractivePixelTransitionCardHandle>();
    render(<InteractivePixelTransitionCard ref={ref} stepDurationMs={200} />);

    expect(ref.current?.isRevealed()).toBe(false);

    act(() => {
      ref.current?.reveal();
      vi.advanceTimersByTime(300);
    });
    expect(ref.current?.isRevealed()).toBe(true);

    act(() => {
      ref.current?.conceal();
      vi.advanceTimersByTime(300);
    });
    expect(ref.current?.isRevealed()).toBe(false);
  });

  it('supports pixel shapes, patterns, and compact explorer mode', () => {
    const { container } = render(
      <InteractivePixelTransitionCard
        compact={true}
        pixelShape="circle"
        pattern="ripple"
        gridSize={5}
      />
    );
    expect(container.querySelector('.pix-compact')).toBeInTheDocument();
    expect(container.querySelectorAll('.pix-cell--circle')).toHaveLength(25);
  });
});

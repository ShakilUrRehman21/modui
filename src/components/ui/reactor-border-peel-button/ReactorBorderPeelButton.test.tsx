import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  ReactorBorderPeelButton,
  type ReactorBorderPeelButtonHandle,
} from './ReactorBorderPeelButton';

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

describe('ReactorBorderPeelButton', () => {
  it('renders with default label', () => {
    render(<ReactorBorderPeelButton />);
    expect(screen.getByRole('button', { name: /explore components/i })).toBeTruthy();
  });

  it('renders custom children', () => {
    render(<ReactorBorderPeelButton>Deploy Now</ReactorBorderPeelButton>);
    expect(screen.getByRole('button', { name: /deploy now/i })).toBeTruthy();
  });

  it('applies variant class', () => {
    const { container } = render(<ReactorBorderPeelButton variant="neon-ice" />);
    expect(container.querySelector('.reactor-variant-neon-ice')).toBeTruthy();
  });

  it('applies size class', () => {
    const { container } = render(<ReactorBorderPeelButton size="lg" />);
    expect(container.querySelector('.reactor-size-lg')).toBeTruthy();
  });

  it('renders four corner bracket elements', () => {
    const { container } = render(<ReactorBorderPeelButton />);
    expect(container.querySelectorAll('.reactor-corner')).toHaveLength(4);
  });

  it('applies peeled class on pointer enter', () => {
    const { container } = render(<ReactorBorderPeelButton />);
    const btn = container.querySelector('.reactor-border-peel-btn')!;
    fireEvent.pointerMove(btn, { clientX: 100, clientY: 50 });
    expect(btn.classList.contains('reactor-peeled')).toBe(true);
  });

  it('removes peeled class on pointer leave', () => {
    const { container } = render(<ReactorBorderPeelButton />);
    const btn = container.querySelector('.reactor-border-peel-btn')!;
    fireEvent.pointerMove(btn, { clientX: 100, clientY: 50 });
    fireEvent.pointerLeave(btn);
    expect(btn.classList.contains('reactor-peeled')).toBe(false);
  });

  it('fires onClick', () => {
    const handler = vi.fn();
    render(<ReactorBorderPeelButton onClick={handler} />);
    fireEvent.click(screen.getByRole('button'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not fire onClick when disabled', () => {
    const handler = vi.fn();
    render(<ReactorBorderPeelButton disabled onClick={handler} />);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('applies disabled class', () => {
    const { container } = render(<ReactorBorderPeelButton disabled />);
    expect(container.querySelector('.reactor-disabled')).toBeTruthy();
  });

  it('applies compact class', () => {
    const { container } = render(<ReactorBorderPeelButton compact />);
    expect(container.querySelector('.reactor-compact')).toBeTruthy();
  });

  it('renders leading icon', () => {
    render(
      <ReactorBorderPeelButton icon={<span data-testid="lead-icon">★</span>} />
    );
    expect(screen.getByTestId('lead-icon')).toBeTruthy();
  });

  it('renders trailing icon', () => {
    const { container } = render(<ReactorBorderPeelButton />);
    expect(container.querySelector('.reactor-icon-trailing')).toBeTruthy();
  });

  it('exposes focus via imperative handle', () => {
    const ref = createRef<ReactorBorderPeelButtonHandle>();
    render(<ReactorBorderPeelButton ref={ref} />);
    act(() => ref.current!.focus());
    expect(document.activeElement?.classList.contains('reactor-border-peel-btn')).toBe(true);
  });

  it('exposes triggerPeel via imperative handle', () => {
    vi.useFakeTimers();
    const ref = createRef<ReactorBorderPeelButtonHandle>();
    const { container } = render(<ReactorBorderPeelButton ref={ref} />);
    act(() => ref.current!.triggerPeel());
    const btn = container.querySelector('.reactor-border-peel-btn')!;
    expect(btn.classList.contains('reactor-peeled')).toBe(true);
    act(() => { vi.advanceTimersByTime(700); });
    expect(btn.classList.contains('reactor-peeled')).toBe(false);
    vi.useRealTimers();
  });

  it('applies all four variant classes', () => {
    const variants = ['chromatic-split', 'neon-ice', 'solar-fracture', 'phantom-edges'] as const;
    variants.forEach((v) => {
      const { container, unmount } = render(<ReactorBorderPeelButton variant={v} />);
      expect(container.querySelector(`.reactor-variant-${v}`)).toBeTruthy();
      unmount();
    });
  });

  it('sets custom peel distance CSS variable', () => {
    const { container } = render(<ReactorBorderPeelButton peelDistance={12} />);
    const btn = container.querySelector('.reactor-border-peel-btn') as HTMLElement;
    expect(btn.style.getPropertyValue('--reactor-peel-distance')).toBe('12px');
  });
});

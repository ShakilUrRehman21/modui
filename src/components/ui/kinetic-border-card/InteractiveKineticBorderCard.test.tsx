import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveKineticBorderCard,
  type InteractiveKineticBorderCardHandle,
} from './InteractiveKineticBorderCard';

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

describe('InteractiveKineticBorderCard', () => {
  it('renders default badge, title, description, and footer', () => {
    render(<InteractiveKineticBorderCard />);
    expect(screen.getByText('Edge Runtime')).toBeTruthy();
    expect(screen.getByText('Zero-Latency Routing')).toBeTruthy();
    expect(screen.getByText(/Move cursor along the card edges/i)).toBeTruthy();
  });

  it('renders custom children when provided', () => {
    render(
      <InteractiveKineticBorderCard>
        <span>Custom Card Content</span>
      </InteractiveKineticBorderCard>
    );
    expect(screen.getByText('Custom Card Content')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveKineticBorderCard variant="indigo-prism" compact />
    );
    const card = container.querySelector('.kinetic-border-card')!;
    expect(card.classList.contains('kbc-variant-indigo-prism')).toBe(true);
    expect(card.classList.contains('kbc-compact')).toBe(true);
  });

  it('adds kbc-hovered on pointerMove and removes on pointerLeave', () => {
    const { container } = render(<InteractiveKineticBorderCard />);
    const card = container.querySelector('.kinetic-border-card')!;
    fireEvent.pointerMove(card, { clientX: 80, clientY: 40 });
    expect(card.classList.contains('kbc-hovered')).toBe(true);
    fireEvent.pointerLeave(card);
    expect(card.classList.contains('kbc-hovered')).toBe(false);
  });

  it('updates glowRadius CSS variable', () => {
    const { container } = render(<InteractiveKineticBorderCard glowRadius={240} />);
    const card = container.querySelector('.kinetic-border-card') as HTMLElement;
    expect(card.style.getPropertyValue('--kbc-radius-glow')).toBe('240px');
  });

  it('exposes focus and pulseBorder via imperative handle', () => {
    vi.useFakeTimers();
    const ref = createRef<InteractiveKineticBorderCardHandle>();
    const { container } = render(<InteractiveKineticBorderCard ref={ref} />);
    const card = container.querySelector('.kinetic-border-card')!;

    act(() => ref.current!.focus());
    expect(document.activeElement).toBe(card);

    act(() => ref.current!.pulseBorder());
    expect(card.classList.contains('kbc-pulsing')).toBe(true);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(card.classList.contains('kbc-pulsing')).toBe(false);
    vi.useRealTimers();
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveFocusCardGrid,
  type InteractiveFocusCardGridHandle,
} from './InteractiveFocusCardGrid';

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

describe('InteractiveFocusCardGrid', () => {
  it('renders accessible list and default cards', () => {
    render(<InteractiveFocusCardGrid />);
    expect(
      screen.getByRole('list', { name: /Interactive Focus Card Grid/i })
    ).toBeTruthy();
    expect(screen.getAllByRole('listitem').length).toBe(3);
  });

  it('applies variant and compact classes with 2 cards', () => {
    const { container } = render(
      <InteractiveFocusCardGrid variant="emerald-focus" compact />
    );
    const root = container.querySelector('.focus-card-grid')!;
    expect(root.classList.contains('fcg--emerald-focus')).toBe(true);
    expect(root.classList.contains('fcg--compact')).toBe(true);
    expect(screen.getAllByRole('listitem').length).toBe(2);
  });

  it('isolates hovered card and fires onSelect on click or Enter', () => {
    const onSelect = vi.fn();
    const { container } = render(
      <InteractiveFocusCardGrid onSelect={onSelect} soundEnabled />
    );
    const root = container.querySelector('.focus-card-grid')!;
    const cards = screen.getAllByRole('listitem');

    fireEvent.mouseEnter(cards[1]);
    expect(root.classList.contains('fcg--has-focus')).toBe(true);
    expect(cards[1].classList.contains('fcg-card--hovered')).toBe(true);

    fireEvent.click(cards[1]);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(cards[1].getAttribute('aria-pressed')).toBe('true');

    fireEvent.keyDown(cards[0], { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(cards[0].getAttribute('aria-pressed')).toBe('true');

    fireEvent.mouseLeave(root);
    expect(root.classList.contains('fcg--has-focus')).toBe(false);
  });

  it('supports imperative selectCard and reset handle', () => {
    const ref = createRef<InteractiveFocusCardGridHandle>();
    render(<InteractiveFocusCardGrid ref={ref} />);
    const cards = screen.getAllByRole('listitem');

    act(() => {
      ref.current?.selectCard('security');
    });
    expect(cards[2].getAttribute('aria-pressed')).toBe('true');

    act(() => {
      ref.current?.reset();
    });
    expect(cards[2].getAttribute('aria-pressed')).toBe('false');
  });
});

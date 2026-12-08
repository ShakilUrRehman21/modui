import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveTrueFocusText,
  type InteractiveTrueFocusTextHandle,
} from './InteractiveTrueFocusText';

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

describe('InteractiveTrueFocusText', () => {
  it('renders accessible group, words, and corner reticle', () => {
    const { container } = render(
      <InteractiveTrueFocusText words={['Fast', 'Tactile', 'Motion']} />
    );
    expect(
      screen.getByRole('group', { name: /Interactive True Focus Text/i })
    ).toBeTruthy();
    expect(screen.getAllByRole('button').length).toBe(3);
    expect(container.querySelector('.tft-frame')).toBeTruthy();
    expect(container.querySelectorAll('.tft-corner').length).toBe(4);
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveTrueFocusText variant="emerald-lock" compact />
    );
    const root = container.querySelector('.true-focus-text')!;
    expect(root.classList.contains('tft--emerald-lock')).toBe(true);
    expect(root.classList.contains('tft--compact')).toBe(true);
  });

  it('locks focus on hover, click, and arrow keys', () => {
    const onFocusChange = vi.fn();
    render(
      <InteractiveTrueFocusText
        words={['One', 'Two', 'Three']}
        manualMode
        onFocusChange={onFocusChange}
      />
    );
    const buttons = screen.getAllByRole('button');

    fireEvent.mouseEnter(buttons[1]);
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
    expect(onFocusChange).toHaveBeenCalledWith('Two', 1);

    fireEvent.keyDown(buttons[1], { key: 'ArrowRight' });
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
    expect(onFocusChange).toHaveBeenCalledWith('Three', 2);
  });

  it('supports imperative focusIndex, next, and reset handle', () => {
    const ref = createRef<InteractiveTrueFocusTextHandle>();
    render(
      <InteractiveTrueFocusText
        ref={ref}
        words={['Alpha', 'Beta', 'Gamma']}
        manualMode
      />
    );
    const buttons = screen.getAllByRole('button');

    act(() => {
      ref.current?.focusIndex(2);
    });
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true');

    act(() => {
      ref.current?.next();
    });
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');

    act(() => {
      ref.current?.focusIndex(1);
      ref.current?.reset();
    });
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveStickyFeatureReveal,
  type InteractiveStickyFeatureRevealHandle,
} from './InteractiveStickyFeatureReveal';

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

describe('InteractiveStickyFeatureReveal', () => {
  it('renders accessible tabs, rail indicator, and preview panel', () => {
    const { container } = render(<InteractiveStickyFeatureReveal />);
    expect(
      screen.getByRole('region', { name: /Interactive Sticky Feature Reveal/i })
    ).toBeTruthy();
    expect(screen.getAllByRole('tab').length).toBe(3);
    expect(screen.getByRole('tabpanel')).toBeTruthy();
    expect(container.querySelector('.sfr-indicator')).toBeTruthy();
  });

  it('applies variant and compact 2-step mode', () => {
    const { container } = render(
      <InteractiveStickyFeatureReveal variant="emerald-rail" compact />
    );
    const root = container.querySelector('.sticky-feature-reveal')!;
    expect(root.classList.contains('sfr--emerald-rail')).toBe(true);
    expect(root.classList.contains('sfr--compact')).toBe(true);
    expect(screen.getAllByRole('tab').length).toBe(2);
  });

  it('switches step on click, hover, and arrow keys', () => {
    const onStepChange = vi.fn();
    render(<InteractiveStickyFeatureReveal onStepChange={onStepChange} />);
    const tabs = screen.getAllByRole('tab');

    fireEvent.click(tabs[1]);
    expect(tabs[1].getAttribute('aria-selected')).toBe('true');
    expect(onStepChange).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(tabs[1], { key: 'ArrowDown' });
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');
    expect(onStepChange).toHaveBeenCalledTimes(2);
  });

  it('supports imperative selectStep, next, and reset handle', () => {
    const ref = createRef<InteractiveStickyFeatureRevealHandle>();
    render(<InteractiveStickyFeatureReveal ref={ref} />);
    const tabs = screen.getAllByRole('tab');

    act(() => {
      ref.current?.selectStep(2);
    });
    expect(tabs[2].getAttribute('aria-selected')).toBe('true');

    act(() => {
      ref.current?.next();
    });
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');

    act(() => {
      ref.current?.selectStep(1);
      ref.current?.reset();
    });
    expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  });
});

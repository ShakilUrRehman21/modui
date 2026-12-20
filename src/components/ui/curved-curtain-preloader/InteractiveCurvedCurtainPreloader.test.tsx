import React, { createRef } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveCurvedCurtainPreloader,
  type InteractiveCurvedCurtainPreloaderHandle,
} from './InteractiveCurvedCurtainPreloader';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('InteractiveCurvedCurtainPreloader', () => {
  it('renders first word immediately and cycles through words before exiting', () => {
    const onComplete = vi.fn();
    render(
      <InteractiveCurvedCurtainPreloader
        words={['Hello', 'Bonjour', 'ModUI']}
        initialDelayMs={300}
        wordIntervalMs={150}
        onComplete={onComplete}
      />
    );

    expect(screen.getByText('Hello')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText('Bonjour')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.getByText('ModUI')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveCurvedCurtainPreloader variant="cobalt-curtain" compact />
    );
    const root = container.querySelector('.curved-curtain-preloader')!;
    expect(root.classList.contains('ccp--cobalt-curtain')).toBe(true);
    expect(root.classList.contains('ccp--compact')).toBe(true);
  });

  it('supports replay button and imperative replay handle', () => {
    const ref = createRef<InteractiveCurvedCurtainPreloaderHandle>();
    render(
      <InteractiveCurvedCurtainPreloader
        ref={ref}
        words={['One', 'Two']}
        initialDelayMs={100}
        wordIntervalMs={100}
        soundEnabled={false}
      />
    );

    act(() => {
      vi.advanceTimersByTime(1400);
    });

    const replayBtn = screen.getByRole('button', { name: /Replay Preloader/i });
    fireEvent.click(replayBtn);
    expect(screen.getByText('One')).toBeTruthy();

    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByText('Two')).toBeTruthy();

    act(() => {
      ref.current?.replay();
    });
    expect(screen.getByText('One')).toBeTruthy();
  });
});

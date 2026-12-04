import React, { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveLiquidTextMorph,
  type InteractiveLiquidTextMorphHandle,
} from './InteractiveLiquidTextMorph';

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

describe('InteractiveLiquidTextMorph', () => {
  it('renders the initial word', () => {
    render(<InteractiveLiquidTextMorph words={['Alpha', 'Beta']} />);
    expect(screen.getAllByText('Alpha').length).toBeGreaterThan(0);
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveLiquidTextMorph variant="cobalt-glow" compact />
    );
    const root = container.querySelector('.liquid-text-morph')!;
    expect(root.classList.contains('ltm-variant-cobalt-glow')).toBe(true);
    expect(root.classList.contains('ltm-compact')).toBe(true);
  });

  it('triggers morph on pointerEnter (hover)', () => {
    const { container } = render(<InteractiveLiquidTextMorph words={['One', 'Two']} />);
    const root = container.querySelector('.liquid-text-morph')!;
    fireEvent.pointerEnter(root);
    expect(root.classList.contains('ltm-morphing')).toBe(true);
  });

  it('exposes triggerMorph and reset via imperative handle', () => {
    const ref = createRef<InteractiveLiquidTextMorphHandle>();
    const { container } = render(
      <InteractiveLiquidTextMorph ref={ref} words={['Start', 'Next']} />
    );
    const root = container.querySelector('.liquid-text-morph')!;

    act(() => ref.current!.triggerMorph());
    expect(root.classList.contains('ltm-morphing')).toBe(true);

    act(() => ref.current!.reset());
    expect(root.classList.contains('ltm-morphing')).toBe(false);
    expect(screen.getAllByText('Start').length).toBeGreaterThan(0);
  });
});

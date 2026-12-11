import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveFloatingTestimonialStack,
  type InteractiveFloatingTestimonialStackHandle,
} from './InteractiveFloatingTestimonialStack';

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
});

describe('InteractiveFloatingTestimonialStack', () => {
  it('renders accessible region, portrait deck, and initial quote', () => {
    const { container } = render(<InteractiveFloatingTestimonialStack />);
    expect(
      screen.getByRole('region', {
        name: /Interactive Floating Testimonial Stack/i,
      })
    ).toBeTruthy();
    expect(container.querySelectorAll('.fts-portrait-card').length).toBe(3);
    expect(screen.getByText('Sarah Chen')).toBeTruthy();
  });

  it('applies variant and compact classes without navigation buttons', () => {
    const { container } = render(
      <InteractiveFloatingTestimonialStack variant="emerald-deck" compact />
    );
    const root = container.querySelector('.floating-testimonial-stack')!;
    expect(root.classList.contains('fts--emerald-deck')).toBe(true);
    expect(root.classList.contains('fts--compact')).toBe(true);
    expect(screen.queryByLabelText('Next testimonial')).toBeNull();
  });

  it('cycles testimonials on button click, deck click, and arrow keys', () => {
    const onActiveChange = vi.fn();
    render(
      <InteractiveFloatingTestimonialStack onActiveChange={onActiveChange} />
    );

    fireEvent.click(screen.getByLabelText('Next testimonial'));
    expect(screen.getByText('Daniel Ortiz')).toBeTruthy();
    expect(onActiveChange).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText('Previous testimonial'));
    expect(screen.getByText('Sarah Chen')).toBeTruthy();
    expect(onActiveChange).toHaveBeenCalledTimes(2);

    const deck = screen.getByLabelText(/Cycle testimonial/i);
    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    expect(screen.getByText('Daniel Ortiz')).toBeTruthy();
  });

  it('supports imperative next, prev, and goTo handle', () => {
    const ref = createRef<InteractiveFloatingTestimonialStackHandle>();
    render(<InteractiveFloatingTestimonialStack ref={ref} />);

    act(() => {
      ref.current?.goTo(2);
    });
    expect(screen.getByText('Maya Lin')).toBeTruthy();

    act(() => {
      ref.current?.prev();
    });
    expect(screen.getByText('Daniel Ortiz')).toBeTruthy();

    act(() => {
      ref.current?.next();
    });
    expect(screen.getByText('Maya Lin')).toBeTruthy();
  });
});

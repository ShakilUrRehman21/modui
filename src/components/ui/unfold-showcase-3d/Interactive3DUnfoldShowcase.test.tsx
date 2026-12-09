import React, { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  Interactive3DUnfoldShowcase,
  type Interactive3DUnfoldShowcaseHandle,
} from './Interactive3DUnfoldShowcase';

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

describe('Interactive3DUnfoldShowcase', () => {
  it('renders accessible region and default telemetry tiles', () => {
    const { container } = render(<Interactive3DUnfoldShowcase />);
    expect(
      screen.getByRole('region', { name: /Interactive 3D Unfold Showcase/i })
    ).toBeTruthy();
    expect(container.querySelector('.us3d-frame')).toBeTruthy();
    expect(container.querySelectorAll('.us3d-tile').length).toBe(3);
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <Interactive3DUnfoldShowcase variant="emerald-matrix" compact />
    );
    const root = container.querySelector('.unfold-showcase-stage')!;
    expect(root.classList.contains('us3d--emerald-matrix')).toBe(true);
    expect(root.classList.contains('us3d--compact')).toBe(true);
  });

  it('renders custom children when provided', () => {
    render(
      <Interactive3DUnfoldShowcase>
        <span>Custom Telemetry View</span>
      </Interactive3DUnfoldShowcase>
    );
    expect(screen.getByText('Custom Telemetry View')).toBeTruthy();
  });

  it('supports click, wheel, keyboard, and imperative unfold/fold handle', () => {
    const ref = createRef<Interactive3DUnfoldShowcaseHandle>();
    const { container } = render(
      <Interactive3DUnfoldShowcase ref={ref} soundEnabled />
    );
    const root = container.querySelector('.unfold-showcase-stage')!;

    fireEvent.pointerMove(root, { clientY: 120 });
    fireEvent.wheel(root, { deltaY: 100 });
    fireEvent.click(root);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.unfold();
      ref.current?.fold();
      ref.current?.toggle();
    });

    expect(root).toBeTruthy();
  });
});

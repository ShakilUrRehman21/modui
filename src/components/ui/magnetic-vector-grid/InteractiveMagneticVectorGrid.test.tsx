import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveMagneticVectorGrid,
  type InteractiveMagneticVectorGridHandle,
} from './InteractiveMagneticVectorGrid';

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

  HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    lineCap: 'round',
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe('InteractiveMagneticVectorGrid', () => {
  it('renders accessible region and canvas', () => {
    const { container } = render(<InteractiveMagneticVectorGrid />);
    const region = screen.getByRole('region', {
      name: /Interactive Magnetic Vector Grid/i,
    });
    expect(region).toBeTruthy();
    expect(container.querySelector('canvas.mvg-canvas')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveMagneticVectorGrid variant="emerald-pulse" compact />
    );
    const root = container.querySelector('.magnetic-vector-grid')!;
    expect(root.classList.contains('mvg--emerald-pulse')).toBe(true);
    expect(root.classList.contains('mvg--compact')).toBe(true);
  });

  it('renders optional foreground children overlay', () => {
    render(
      <InteractiveMagneticVectorGrid>
        <span>Hero Overlay</span>
      </InteractiveMagneticVectorGrid>
    );
    expect(screen.getByText('Hero Overlay')).toBeTruthy();
  });

  it('supports pointer move, click, keyboard pulse, and imperative handle', () => {
    const ref = createRef<InteractiveMagneticVectorGridHandle>();
    const { container } = render(
      <InteractiveMagneticVectorGrid ref={ref} soundEnabled />
    );
    const root = container.querySelector('.magnetic-vector-grid')!;

    fireEvent.pointerMove(root, { clientX: 80, clientY: 60 });
    fireEvent.click(root, { clientX: 80, clientY: 60 });
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.triggerPulse(120, 90);
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

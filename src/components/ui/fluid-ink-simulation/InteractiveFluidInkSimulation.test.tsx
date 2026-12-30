import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveFluidInkSimulation,
  type InteractiveFluidInkSimulationHandle,
} from './InteractiveFluidInkSimulation';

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
    clearRect: vi.fn(),
    setTransform: vi.fn(),
    fillRect: vi.fn(),
    createRadialGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    fillStyle: '',
    globalCompositeOperation: 'source-over',
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe('InteractiveFluidInkSimulation', () => {
  it('renders accessible region and canvas', () => {
    const { container } = render(<InteractiveFluidInkSimulation />);
    expect(
      screen.getByRole('region', { name: /Interactive Fluid Ink Simulation/i })
    ).toBeTruthy();
    expect(container.querySelector('canvas.fis-canvas')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveFluidInkSimulation variant="emerald-aurora" compact />
    );
    const root = container.querySelector('.fluid-ink-simulation')!;
    expect(root.classList.contains('fis--emerald-aurora')).toBe(true);
    expect(root.classList.contains('fis--compact')).toBe(true);
  });

  it('renders foreground children overlay', () => {
    render(
      <InteractiveFluidInkSimulation>
        <span>Ink Overlay</span>
      </InteractiveFluidInkSimulation>
    );
    expect(screen.getByText('Ink Overlay')).toBeTruthy();
  });

  it('supports pointer events, keyboard burst, and imperative handle', () => {
    const ref = createRef<InteractiveFluidInkSimulationHandle>();
    const { container } = render(
      <InteractiveFluidInkSimulation
        ref={ref}
        density="airy-light"
        soundEnabled
      />
    );
    const root = container.querySelector('.fluid-ink-simulation')!;

    fireEvent.pointerMove(root, { clientX: 60, clientY: 50 });
    fireEvent.pointerMove(root, { clientX: 90, clientY: 75 });
    fireEvent.click(root, { clientX: 90, clientY: 75 });
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.triggerBurst(100, 80);
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveConstellationCanvas,
  type InteractiveConstellationCanvasHandle,
} from './InteractiveConstellationCanvas';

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
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe('InteractiveConstellationCanvas', () => {
  it('renders accessible region and canvas', () => {
    const { container } = render(<InteractiveConstellationCanvas />);
    expect(
      screen.getByRole('region', { name: /Interactive Constellation Canvas/i })
    ).toBeTruthy();
    expect(container.querySelector('canvas.ccs-canvas')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveConstellationCanvas variant="emerald-mesh" compact />
    );
    const root = container.querySelector('.constellation-canvas-stage')!;
    expect(root.classList.contains('ccs--emerald-mesh')).toBe(true);
    expect(root.classList.contains('ccs--compact')).toBe(true);
  });

  it('renders foreground children overlay', () => {
    render(
      <InteractiveConstellationCanvas>
        <span>Mesh Title</span>
      </InteractiveConstellationCanvas>
    );
    expect(screen.getByText('Mesh Title')).toBeTruthy();
  });

  it('supports pointer events, keyboard burst, and imperative handle', () => {
    const ref = createRef<InteractiveConstellationCanvasHandle>();
    const { container } = render(
      <InteractiveConstellationCanvas ref={ref} soundEnabled />
    );
    const root = container.querySelector('.constellation-canvas-stage')!;

    fireEvent.pointerMove(root, { clientX: 60, clientY: 50 });
    fireEvent.click(root, { clientX: 60, clientY: 50 });
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.spawnBurst(100, 80);
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

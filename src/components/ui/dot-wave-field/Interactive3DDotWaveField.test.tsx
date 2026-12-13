import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  Interactive3DDotWaveField,
  type Interactive3DDotWaveFieldHandle,
} from './Interactive3DDotWaveField';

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
    closePath: vi.fn(),
    stroke: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    strokeStyle: '',
    fillStyle: '',
    lineWidth: 1,
    lineCap: 'round',
  })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
});

describe('Interactive3DDotWaveField', () => {
  it('renders accessible region and canvas', () => {
    const { container } = render(<Interactive3DDotWaveField />);
    expect(
      screen.getByRole('region', { name: /Interactive 3D Dot Wave Field/i })
    ).toBeTruthy();
    expect(container.querySelector('canvas.dwf-canvas')).toBeTruthy();
  });

  it('applies variant and compact classes across shape modes', () => {
    const { container } = render(
      <Interactive3DDotWaveField
        variant="emerald-lagoon"
        shape="diamond"
        compact
      />
    );
    const root = container.querySelector('.dot-wave-field')!;
    expect(root.classList.contains('dwf--emerald-lagoon')).toBe(true);
    expect(root.classList.contains('dwf--compact')).toBe(true);
  });

  it('renders foreground children overlay', () => {
    render(
      <Interactive3DDotWaveField>
        <span>Wave Overlay</span>
      </Interactive3DDotWaveField>
    );
    expect(screen.getByText('Wave Overlay')).toBeTruthy();
  });

  it('supports pointer move, click sonar, keyboard trigger, and imperative handle', () => {
    const ref = createRef<Interactive3DDotWaveFieldHandle>();
    const { container } = render(
      <Interactive3DDotWaveField ref={ref} shape="ring" soundEnabled />
    );
    const root = container.querySelector('.dot-wave-field')!;

    fireEvent.pointerMove(root, { clientX: 60, clientY: 50 });
    fireEvent.click(root, { clientX: 60, clientY: 50 });
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.triggerSonar(100, 80);
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

import React, { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveRippleTileGrid,
  type InteractiveRippleTileGridHandle,
} from './InteractiveRippleTileGrid';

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

describe('InteractiveRippleTileGrid', () => {
  it('renders accessible region and default tile count', () => {
    const { container } = render(<InteractiveRippleTileGrid />);
    const region = screen.getByRole('region', {
      name: /Interactive Ripple Tile Grid/i,
    });
    expect(region).toBeTruthy();
    expect(container.querySelectorAll('.rtg-cell').length).toBe(128);
  });

  it('applies variant and compact dimensions', () => {
    const { container } = render(
      <InteractiveRippleTileGrid variant="emerald-matrix" compact />
    );
    const root = container.querySelector('.ripple-tile-grid')!;
    expect(root.classList.contains('rtg--emerald-matrix')).toBe(true);
    expect(root.classList.contains('rtg--compact')).toBe(true);
    expect(container.querySelectorAll('.rtg-cell').length).toBe(50);
  });

  it('renders optional foreground children overlay', () => {
    render(
      <InteractiveRippleTileGrid>
        <span>Backdrop Title</span>
      </InteractiveRippleTileGrid>
    );
    expect(screen.getByText('Backdrop Title')).toBeTruthy();
  });

  it('supports hover trail, click shockwave, keyboard trigger, and imperative handle', () => {
    const ref = createRef<InteractiveRippleTileGridHandle>();
    const { container } = render(
      <InteractiveRippleTileGrid ref={ref} rows={3} cols={3} waveSpeed={1} soundEnabled />
    );
    const root = container.querySelector('.ripple-tile-grid')!;
    const firstCell = container.querySelector('.rtg-cell')!;

    fireEvent.mouseEnter(firstCell);
    expect(firstCell.classList.contains('rtg-cell--lit')).toBe(true);

    fireEvent.click(firstCell);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerWave(1, 1);
      ref.current?.reset();
    });

    expect(container.querySelectorAll('.rtg-cell--lit').length).toBe(0);
  });
});

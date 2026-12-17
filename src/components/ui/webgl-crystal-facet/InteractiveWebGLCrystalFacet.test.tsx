import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLCrystalFacet,
  type InteractiveWebGLCrystalFacetHandle,
} from './InteractiveWebGLCrystalFacet';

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

  HTMLCanvasElement.prototype.getContext = vi.fn(() => null);
});

describe('InteractiveWebGLCrystalFacet', () => {
  it('renders accessible region and graceful fallback when WebGL is unavailable', () => {
    const { container } = render(<InteractiveWebGLCrystalFacet />);
    expect(
      screen.getByRole('region', { name: /Interactive WebGL Crystal Facet/i })
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
    expect(container.querySelector('.wcf-fallback-gem')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLCrystalFacet variant="emerald-jade" compact />
    );
    const root = container.querySelector('.webgl-crystal-facet')!;
    expect(root.classList.contains('wcf--emerald-jade')).toBe(true);
    expect(root.classList.contains('wcf--compact')).toBe(true);
  });

  it('cycles crystal cut on click and keyboard Enter', () => {
    const onCutChange = vi.fn();
    const { container } = render(
      <InteractiveWebGLCrystalFacet onCutChange={onCutChange} />
    );
    const root = container.querySelector('.webgl-crystal-facet')!;

    expect(screen.getByText('Platonic Crystal')).toBeTruthy();
    fireEvent.pointerDown(root, { clientX: 50, clientY: 50 });
    fireEvent.pointerUp(root);
    expect(onCutChange).toHaveBeenCalledWith('brilliant');
    expect(screen.getByText('Brilliant Cut Gem')).toBeTruthy();

    fireEvent.keyDown(root, { key: 'Enter' });
    expect(onCutChange).toHaveBeenCalledWith('octahedron');
  });

  it('supports drag orbit and imperative handle', () => {
    const ref = createRef<InteractiveWebGLCrystalFacetHandle>();
    const { container } = render(
      <InteractiveWebGLCrystalFacet ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-crystal-facet')!;

    fireEvent.pointerDown(root, { clientX: 20, clientY: 20 });
    fireEvent.pointerMove(root, { clientX: 100, clientY: 60 });
    fireEvent.pointerUp(root);
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.nextCut();
      ref.current?.reset();
    });

    expect(screen.getByText('Platonic Crystal')).toBeTruthy();
  });
});

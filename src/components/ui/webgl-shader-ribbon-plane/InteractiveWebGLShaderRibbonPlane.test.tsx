import React, { createRef } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveWebGLShaderRibbonPlane,
  type InteractiveWebGLShaderRibbonPlaneHandle,
} from './InteractiveWebGLShaderRibbonPlane';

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

  HTMLCanvasElement.prototype.getContext = vi.fn(() => null);
});

describe('InteractiveWebGLShaderRibbonPlane', () => {
  it('renders accessible region and graceful fallback when WebGL is unavailable', () => {
    const { container } = render(<InteractiveWebGLShaderRibbonPlane />);
    expect(
      screen.getByRole('region', {
        name: /Interactive WebGL Shader Ribbon Plane/i,
      })
    ).toBeTruthy();
    expect(
      container.querySelector('[data-webgl-fallback="true"]')
    ).toBeTruthy();
    expect(container.querySelector('.wsr-fallback-mesh')).toBeTruthy();
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveWebGLShaderRibbonPlane variant="emerald-weave" compact />
    );
    const root = container.querySelector('.webgl-shader-ribbon-plane')!;
    expect(root.classList.contains('wsr--emerald-weave')).toBe(true);
    expect(root.classList.contains('wsr--compact')).toBe(true);
  });

  it('renders custom overlay children', () => {
    render(
      <InteractiveWebGLShaderRibbonPlane>
        <span>Ribbon Surface</span>
      </InteractiveWebGLShaderRibbonPlane>
    );
    expect(screen.getByText('Ribbon Surface')).toBeTruthy();
  });

  it('supports pointer move, click/keyboard ripple, and imperative handle', () => {
    const ref = createRef<InteractiveWebGLShaderRibbonPlaneHandle>();
    const { container } = render(
      <InteractiveWebGLShaderRibbonPlane ref={ref} soundEnabled />
    );
    const root = container.querySelector('.webgl-shader-ribbon-plane')!;

    fireEvent.pointerMove(root, { clientX: 90, clientY: 60 });
    fireEvent.click(root);
    fireEvent.pointerLeave(root);
    fireEvent.keyDown(root, { key: 'Enter' });

    act(() => {
      ref.current?.triggerRipple();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

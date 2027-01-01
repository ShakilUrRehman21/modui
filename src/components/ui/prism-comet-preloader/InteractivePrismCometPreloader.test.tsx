import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  computeCoordinateRig,
  computePortalFlight,
  computeStageIndex,
  evaluateLoadCurve,
  parseHexColor,
} from './cometMath';
import { InteractivePrismCometPreloader } from './InteractivePrismCometPreloader';

describe('cometMath', () => {
  it('evaluates monotonic load curve from 0 to 1', () => {
    expect(evaluateLoadCurve(0)).toBe(0);
    expect(evaluateLoadCurve(1)).toBe(1);
    const a = evaluateLoadCurve(0.2);
    const b = evaluateLoadCurve(0.6);
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
  });

  it('maps normalized progress into continuous morph stages 0..4', () => {
    expect(computeStageIndex(0)).toBe(0);
    expect(computeStageIndex(1)).toBe(4);
    expect(computeStageIndex(0.5)).toBeGreaterThanOrEqual(2);
  });

  it('computes continuous coordinate rig and portal ignition flight', () => {
    const rig = computeCoordinateRig(3.2, 16 / 9);
    expect(rig.sweep).toBeGreaterThan(0);
    expect(rig.zoom).toBeGreaterThanOrEqual(1);

    const start = computePortalFlight(0, 16 / 9);
    const end = computePortalFlight(1, 16 / 9);
    expect(end.portalMix).toBe(1);
    expect(end.radius).toBeGreaterThan(start.radius);
  });

  it('parses valid 3-digit and 6-digit hex colors', () => {
    expect(parseHexColor('#fff')).toEqual([1, 1, 1]);
    expect(parseHexColor('#03030b')?.[2]).toBeCloseTo(11 / 255, 4);
    expect(parseHexColor('invalid')).toBeNull();
  });
});

describe('InteractivePrismCometPreloader', () => {
  it('renders accessible preloader button, HUD counter, and SVG fallback in jsdom', () => {
    const { container } = render(
      <InteractivePrismCometPreloader word="Solstice" caption="Night one" height="400px" />
    );
    expect(
      screen.getByRole('button', { name: /loading prism comet preloader/i })
    ).toBeInTheDocument();
    expect(container.querySelector('.modui-comet-wordmark')).toHaveTextContent('Solstice');
    expect(container.querySelector('.modui-comet-fallback-star')).toBeInTheDocument();
  });
});

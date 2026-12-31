import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ConstellationPreloader } from './ConstellationPreloader';

describe('ConstellationPreloader', () => {
  it('renders accessible loading status and SVG constellation geometry', () => {
    const { container } = render(
      <ConstellationPreloader dots={12} fullscreen={false} lockScroll={false} />
    );
    expect(screen.getByRole('status', { name: /loading/i })).toHaveAttribute(
      'aria-busy',
      'true'
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('clamps dot count between 8 and 16', () => {
    const { container } = render(
      <ConstellationPreloader dots={4} fullscreen={false} lockScroll={false} />
    );
    // 1 centre dot + 8 ring dots + 1 initial ripple circle = 10 circles
    expect(container.querySelectorAll('circle').length).toBeGreaterThanOrEqual(9);
  });
});

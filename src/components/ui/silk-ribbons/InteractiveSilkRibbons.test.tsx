import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InteractiveSilkRibbons } from './InteractiveSilkRibbons';

describe('InteractiveSilkRibbons', () => {
  it('renders accessible canvas region and live status caption', () => {
    render(<InteractiveSilkRibbons />);
    expect(
      screen.getByRole('img', {
        name: /interactive velocity-reactive silk ribbon trail/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/velocity calligraphy/i)).toBeInTheDocument();
  });

  it('hides caption chrome when compact is true', () => {
    render(<InteractiveSilkRibbons compact />);
    expect(screen.queryByText(/velocity calligraphy/i)).not.toBeInTheDocument();
  });
});

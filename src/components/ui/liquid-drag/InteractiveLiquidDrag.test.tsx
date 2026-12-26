import React from 'react';
import { render, screen } from '@testing-library/react';
import { InteractiveLiquidDrag } from './InteractiveLiquidDrag';

describe('InteractiveLiquidDrag', () => {
  it('renders carousel region and pagination dots', () => {
    render(<InteractiveLiquidDrag />);
    expect(
      screen.getByRole('region', { name: 'Interactive Liquid Drag Carousel' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(4);
  });
});

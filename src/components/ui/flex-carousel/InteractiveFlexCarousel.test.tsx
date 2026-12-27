import React from 'react';
import { render, screen } from '@testing-library/react';
import { InteractiveFlexCarousel } from './InteractiveFlexCarousel';

describe('InteractiveFlexCarousel', () => {
  it('renders accessible carousel region and live status', () => {
    render(<InteractiveFlexCarousel />);
    expect(
      screen.getByRole('region', { name: 'Flex Carousel' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Iridescence, 1 of 8/i)).toBeInTheDocument();
  });
});

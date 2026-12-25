import React from 'react';
import { render, screen } from '@testing-library/react';
import { InteractiveHalftoneReveal } from './InteractiveHalftoneReveal';

describe('InteractiveHalftoneReveal', () => {
  it('renders interactive halftone surface with badge', () => {
    render(<InteractiveHalftoneReveal mode="duotone" shape="diamond" />);
    expect(
      screen.getByRole('button', { name: 'Interactive Halftone Reveal' })
    ).toBeInTheDocument();
    expect(screen.getByText(/duotone · diamond/i)).toBeInTheDocument();
  });
});

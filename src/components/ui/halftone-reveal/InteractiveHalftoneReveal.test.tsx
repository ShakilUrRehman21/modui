import React from 'react';
import { render, screen } from '@testing-library/react';
import { InteractiveHalftoneReveal } from './InteractiveHalftoneReveal';

describe('InteractiveHalftoneReveal', () => {
  it('renders headline and kicker', () => {
    render(
      <InteractiveHalftoneReveal
        kicker="Test Kicker"
        headline="Halftone Headline"
      />
    );
    expect(screen.getByText('Test Kicker')).toBeInTheDocument();
    expect(screen.getByText('Halftone Headline')).toBeInTheDocument();
  });
});

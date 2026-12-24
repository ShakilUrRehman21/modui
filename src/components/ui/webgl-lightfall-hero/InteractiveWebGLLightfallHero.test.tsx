import React from 'react';
import { render, screen } from '@testing-library/react';
import { InteractiveWebGLLightfallHero } from './InteractiveWebGLLightfallHero';

describe('InteractiveWebGLLightfallHero', () => {
  it('renders hero copy and CTA button', () => {
    render(
      <InteractiveWebGLLightfallHero
        kicker="Test Kicker"
        headline="Lightfall Headline"
        ctaLabel="Launch"
      />
    );
    expect(screen.getByText('Test Kicker')).toBeInTheDocument();
    expect(screen.getByText('Lightfall Headline')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Launch' })).toBeInTheDocument();
  });
});

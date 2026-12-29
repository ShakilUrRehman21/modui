import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InteractiveAcidSquares } from './InteractiveAcidSquares';

describe('InteractiveAcidSquares', () => {
  it('mounts cleanly and renders the WebGL stage container', () => {
    const { container } = render(<InteractiveAcidSquares />);
    expect(container.querySelector('.modui-asq')).toBeInTheDocument();
    expect(container.querySelector('.modui-asq-stage')).toBeInTheDocument();
  });

  it('accepts custom lighting, shape, and color props', () => {
    const { container } = render(
      <InteractiveAcidSquares
        accentColor="#22d3ee"
        secondaryColor="#a855f7"
        lighting="backlit"
        shape="round"
        lightMode
      />
    );
    expect(container.querySelector('.modui-asq')).toBeInTheDocument();
  });
});

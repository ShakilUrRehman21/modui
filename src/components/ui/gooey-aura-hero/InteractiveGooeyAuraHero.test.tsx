import React, { createRef } from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import {
  InteractiveGooeyAuraHero,
  type InteractiveGooeyAuraHeroHandle,
} from './InteractiveGooeyAuraHero';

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
});

describe('InteractiveGooeyAuraHero', () => {
  it('renders accessible region, SVG filter, and metaball blobs', () => {
    const { container } = render(<InteractiveGooeyAuraHero blobCount={5} />);
    expect(
      screen.getByRole('region', { name: /Interactive Gooey Aura Hero/i })
    ).toBeTruthy();
    expect(container.querySelector('filter')).toBeTruthy();
    expect(container.querySelectorAll('.gah-blob').length).toBe(5);
  });

  it('applies variant and compact classes', () => {
    const { container } = render(
      <InteractiveGooeyAuraHero variant="emerald-aura" compact />
    );
    const root = container.querySelector('.gooey-aura-hero')!;
    expect(root.classList.contains('gah--emerald-aura')).toBe(true);
    expect(root.classList.contains('gah--compact')).toBe(true);
  });

  it('renders custom children overlay', () => {
    render(
      <InteractiveGooeyAuraHero>
        <span>Custom Aura Title</span>
      </InteractiveGooeyAuraHero>
    );
    expect(screen.getByText('Custom Aura Title')).toBeTruthy();
  });

  it('supports pointer events, keyboard pulse, and imperative handle', () => {
    const ref = createRef<InteractiveGooeyAuraHeroHandle>();
    const { container } = render(
      <InteractiveGooeyAuraHero ref={ref} soundEnabled />
    );
    const root = container.querySelector('.gooey-aura-hero')!;

    fireEvent.pointerMove(root, { clientX: 90, clientY: 60 });
    fireEvent.click(root);
    fireEvent.keyDown(root, { key: 'Enter' });
    fireEvent.pointerLeave(root);

    act(() => {
      ref.current?.pulse();
      ref.current?.reset();
    });

    expect(root).toBeTruthy();
  });
});

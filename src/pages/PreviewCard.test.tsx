import { act, cleanup, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { ComponentRegistryItem } from '../registry/components';
import { PreviewCard } from './PreviewCard';
import { useThumbnailReplay } from './component-demos/useThumbnailReplay';
import { createPreviewClock, previewDuration } from './previewClock';

vi.mock('./component-demos', () => ({
  DEMO_LOADERS: {},
  COMPONENT_DEMOS: {
    probe: ({ replayKey }: { replayKey: number }) => <canvas data-play={replayKey} />,
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('waits for visibility and forwards each entry without replacing the canvas', () => {
  let visible: (entries: { isIntersecting: boolean }[]) => void;
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: typeof visible) { visible = callback; }
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  const comp = { slug: 'probe', name: 'Probe', category: 'Cards & Surfaces' } as ComponentRegistryItem;
  const { container, getByRole } = render(<PreviewCard comp={comp} onNavigate={vi.fn()} />);
  expect(container.querySelector('canvas')).toBeNull();
  act(() => visible([{ isIntersecting: true }]));
  const canvas = container.querySelector('canvas');
  expect(canvas).toHaveAttribute('data-play', '0');
  expect(canvas?.closest('.catalog-stage')).toHaveAttribute('inert');
  const card = getByRole('article');
  fireEvent.pointerEnter(card);
  fireEvent.pointerLeave(card);
  fireEvent.pointerEnter(card);
  expect(container.querySelector('canvas')).toBe(canvas);
  expect(canvas).toHaveAttribute('data-play', '2');
});

it('plays once, skips duplicate native intros and respects reduced motion', () => {
  vi.useFakeTimers();
  const play = vi.fn();
  const intro = vi.fn();
  const { rerender } = renderHook((key: number) => {
    useThumbnailReplay(true, key, play);
    useThumbnailReplay(true, key, intro, true);
  }, { initialProps: 0 });
  vi.advanceTimersByTime(30000);
  expect(play).toHaveBeenCalledTimes(1);
  expect(intro).not.toHaveBeenCalled();
  rerender(1);
  vi.advanceTimersByTime(30000);
  expect(play).toHaveBeenCalledTimes(2);
  expect(intro).toHaveBeenCalledTimes(1);
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  rerender(2);
  vi.advanceTimersByTime(30000);
  expect(play).toHaveBeenCalledTimes(2);
  expect(intro).toHaveBeenCalledTimes(1);
});

it('suspends a continuous renderer and draws one still frame for reduced motion', () => {
  vi.useFakeTimers();
  const clock = createPreviewClock();
  let frames = 0;
  function draw() {
    frames++;
    clock.requestAnimationFrame(draw);
  }
  clock.requestAnimationFrame(draw);
  clock.play(false);
  vi.advanceTimersByTime(previewDuration + 100);
  const total = frames;
  expect(total).toBeGreaterThan(1);
  vi.advanceTimersByTime(5000);
  expect(frames).toBe(total);
  clock.play(true);
  vi.advanceTimersByTime(5000);
  expect(frames).toBe(total + 1);
  clock.play(false);
  vi.advanceTimersByTime(100);
  expect(frames).toBeGreaterThan(total + 1);
  clock.pause();
  expect(vi.getTimerCount()).toBe(0);
});

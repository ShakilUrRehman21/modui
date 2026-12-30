import { useEffect, useRef, useState } from 'react';
import { previewDuration } from '../previewClock';

export const reducedMotion = '(prefers-reduced-motion: reduce)';

/** Delay the first gesture until the resting state has painted. Native intros run themselves. */
export function useThumbnailReplay(
  thumbnail: boolean,
  replayKey: number,
  play: () => void | (() => void),
  nativeIntro = false,
) {
  const action = useRef(play);
  useEffect(() => { action.current = play; });
  useEffect(() => {
    if (!thumbnail || (nativeIntro && replayKey <= 0)) return;
    const preference = window.matchMedia?.(reducedMotion);
    if (preference?.matches) return;
    let cleanup: void | (() => void);
    const timer = window.setTimeout(() => {
      if (!preference?.matches) cleanup = action.current();
    }, replayKey > 0 ? 0 : 280);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [thumbnail, replayKey, nativeIntro]);
}

/** Limit autoplay in timer-driven demos to the same window as canvas previews. */
export function useThumbnailPlayback(thumbnail: boolean, replayKey: number) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!thumbnail) return;
    const preference = window.matchMedia?.(reducedMotion);
    if (preference?.matches) return;
    const stop = () => setPlaying(false);
    setPlaying(true);
    const timer = window.setTimeout(stop, previewDuration);
    preference?.addEventListener?.('change', stop);
    return () => {
      window.clearTimeout(timer);
      preference?.removeEventListener?.('change', stop);
    };
  }, [thumbnail, replayKey]);
  return playing;
}

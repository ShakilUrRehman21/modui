export const previewDuration = 2600;

// Suspend the next frame instead of tearing down the renderer and its GPU resources.
// Full demos use the browser's own frame methods.
export function createPreviewClock() {
  let serial = 0;
  let frame: number | undefined;
  let until = 0;
  let active = false;
  const pending = new Map<number, FrameRequestCallback>();

  function schedule() {
    if (active && pending.size && frame === undefined) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  function tick(now: number) {
    frame = undefined;
    if (now >= until) active = false;
    for (const id of Array.from(pending.keys())) {
      const callback = pending.get(id);
      pending.delete(id);
      callback?.(now);
    }
  }

  return {
    requestAnimationFrame(callback: FrameRequestCallback) {
      const id = ++serial;
      pending.set(id, callback);
      schedule();
      return id;
    },
    cancelAnimationFrame(id: number) {
      pending.delete(id);
    },
    play(reduced: boolean) {
      active = true;
      until = reduced ? 0 : performance.now() + previewDuration;
      schedule();
    },
    pause() {
      active = false;
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      frame = undefined;
    },
  };
}

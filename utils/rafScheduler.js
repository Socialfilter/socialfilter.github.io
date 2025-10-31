let rafId = null; 
let _canvas, _ctx, _getOriginalImageData, _controls, _callback;

/**
 * Initialize scheduler with canvas, context, controls, and the reapply callback
 */
export function initScheduler(canvas, ctx, getOriginalImageData, controls, callback) {
  _canvas = canvas;
  _ctx = ctx;
  _getOriginalImageData = getOriginalImageData;
  _controls = controls;
  _callback = callback;
}

/**
 * Schedule a reapply of current settings.
 * Debounced via requestAnimationFrame: only the last call in a frame will run.
 */
export function scheduleReapply() {
  if (!_callback) return;
  if (rafId !== null) cancelAnimationFrame(rafId);

  rafId = requestAnimationFrame(() => {
    rafId = null;
    _callback(_canvas, _ctx, _getOriginalImageData, _controls);
  });
}

/**
 * Cancel any queued reapply (used for hard reset or new image)
 */
export function cancelScheduledReapply() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

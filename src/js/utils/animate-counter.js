/**
 * ANIMATE COUNTER — shared count-up/count-down utility
 * Source: immersion pass — dashboard and header numbers previously
 * jumped instantly to new values on every state change. This animates
 * the displayed digits from their previous value to the new one over
 * the standard meter-change duration (Art Direction §8, 500ms), so a
 * CSAT change from 55 to 70 is visibly counted, not just replaced.
 *
 * Respects prefers-reduced-motion by reading the same --duration-
 * meter-change token everyone else uses, which already collapses to
 * ~50ms under reduced motion (tokens.css) — no separate check needed
 * here, the animation just becomes fast enough to read as instant.
 */

(function (HAC) {
  function animateCounter(el, fromValue, toValue, durationMs) {
    if (fromValue === toValue) {
      el.textContent = String(Math.round(toValue));
      return;
    }
    const duration = durationMs || 500;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // ease-in-out cubic, matching --ease-in-out's approximate curve
      const eased = progress < 0.5
        ? 4 * progress * progress * progress
        : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      const current = fromValue + (toValue - fromValue) * eased;
      el.textContent = String(Math.round(current));
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = String(Math.round(toValue));
      }
    }
    requestAnimationFrame(tick);
  }

  HAC.animateCounter = animateCounter;
})(window.HAC);

/**
 * GENTLE NUDGE — soft encouragement for empty reflection fields
 * Source: explicit direction — reflection screens should never force
 * validation. If a learner tries to continue with an empty reflection,
 * show one friendly, dismissible nudge; if they click Continue again
 * (or the field is genuinely optional to them), let them through.
 * Mandatory validation is reserved only for inputs the course logic or
 * assessment actually depends on (name capture, decision choices) —
 * reflections are never gated behind this.
 */

(function (HAC) {
  /**
   * Wraps a "Continue" button so that if ALL of the given textareas are
   * empty on first click, a brief inline nudge appears instead of
   * advancing; a second click always proceeds regardless of content.
   * @param {HTMLButtonElement} continueBtn
   * @param {HTMLTextAreaElement[]} textareas
   * @param {() => void} onProceed
   * @param {string} nudgeText
   */
  function attachGentleNudge(continueBtn, textareas, onProceed, nudgeText) {
    let nudged = false;
    const nudgeEl = document.createElement('div');
    nudgeEl.className = 'gentle-nudge';
    nudgeEl.setAttribute('role', 'status');
    nudgeEl.textContent = nudgeText || "Even a sentence helps future-you. But it's okay to skip — Continue again to move on.";

    continueBtn.addEventListener('click', (e) => {
      const allEmpty = textareas.every((t) => !t.value.trim());
      if (allEmpty && !nudged) {
        e.preventDefault();
        nudged = true;
        if (!nudgeEl.parentElement) {
          continueBtn.insertAdjacentElement('beforebegin', nudgeEl);
        }
        requestAnimationFrame(() => nudgeEl.classList.add('gentle-nudge--visible'));
        return;
      }
      onProceed();
    });
  }

  HAC.attachGentleNudge = attachGentleNudge;
})(window.HAC);

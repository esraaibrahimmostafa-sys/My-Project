/**
 * APP — entry point
 * Wires ShiftState, Router, Screen Flow, and the persistent Shift Header
 * together. Individual screen content registers itself with the router
 * via HAC.registerScreen() — this file never hardcodes screen content,
 * only the shell they render inside.
 *
 * Loaded last in index.html, after every other src/js/**\/*.js file has
 * attached to window.HAC.
 */

(function (HAC) {
  const { div } = HAC.dom;

  const appRoot = document.getElementById('app-root');

  let headerEl = null;
  let canvasEl = null;

  function buildShell() {
    headerEl = HAC.ShiftHeader.renderShiftHeader();
    canvasEl = div({ class: 'screen-canvas', id: 'screen-canvas' });
    appRoot.appendChild(headerEl);
    appRoot.appendChild(canvasEl);
  }

  buildShell();

  const router = new HAC.Router(canvasEl);

  // Coalesce rapid-fire state notifications into a single header rebuild
  // per animation frame. A single user action (e.g. selecting a decision
  // card) can trigger 3-4 separate state.notify() calls in the same tick
  // (choice recorded, score delta applied, decision history appended) —
  // rebuilding the header synchronously on each one meant a counter
  // animation kicked off by the 2nd call was immediately clobbered by a
  // same-value no-op animation from the 3rd/4th call before it could
  // finish, which is why CSAT/Risk appeared to "jump" instead of count.
  // Found and fixed during the immersion pass.
  let headerRebuildScheduled = false;
  function scheduleHeaderRebuild() {
    if (headerRebuildScheduled) return;
    headerRebuildScheduled = true;
    requestAnimationFrame(() => {
      headerRebuildScheduled = false;
      canvasEl.setAttribute('data-act-tint', HAC.ShiftHeader.getActTint());
      headerEl = HAC.ShiftHeader.updateShiftHeader(headerEl);
    });
  }

  HAC.shiftState.subscribe(scheduleHeaderRebuild);

  /**
   * Screens register a render function; this wraps it so every screen
   * automatically gets the .screen entrance animation and a consistent
   * inner max-width container, without every screen file repeating that
   * boilerplate.
   */
  function registerScreen(screenId, renderFn) {
    router.register(screenId, (state) => {
      const inner = div({ class: 'screen-canvas__inner' }, [renderFn(state)]);
      return div({ class: 'screen', id: screenId }, [inner]);
    });
  }

  /**
   * Screens call this instead of router.goTo() directly when advancing via
   * the "next" flow — it consults screen-flow.js so branching logic never
   * needs to be duplicated inside individual screen files.
   */
  function advance() {
    const current = HAC.shiftState.get().progress.currentScreenId;
    const next = HAC.screenFlow.getNextScreen(current);
    router.goTo(next);
  }

  function goToScreen(screenId) {
    router.goTo(screenId);
  }

  HAC.registerScreen = registerScreen;
  HAC.advance = advance;
  HAC.goToScreen = goToScreen;
  HAC.router = router;

  // Initial tint + start — this must run AFTER all screens have called
  // HAC.registerScreen (see index.html script order: screens load before
  // this IIFE runs its start() call, via HAC.startApp() below).
  HAC.startApp = function () {
    canvasEl.setAttribute('data-act-tint', HAC.ShiftHeader.getActTint());
    router.start();
  };
})(window.HAC);

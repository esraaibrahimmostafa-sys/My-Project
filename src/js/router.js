/**
 * ROUTER — minimal screen router
 * Not a general-purpose SPA router — this experience is strictly linear
 * with defined branch points (Blueprint §6 Decision Tree), so a full
 * client-side routing library would be unused complexity. This is just
 * enough to swap the visible screen and keep state.progress.currentScreenId
 * in sync for save/resume (Blueprint §4.4 SaveTimestamp / resume logic).
 *
 * Attaches to window.HAC.Router — see dom.js header comment.
 */

(function (HAC) {
  class Router {
    constructor(rootEl) {
      this.root = rootEl;
      this.screens = new Map(); // screenId -> render function
    }

    register(screenId, renderFn) {
      this.screens.set(screenId, renderFn);
    }

    goTo(screenId) {
      if (!this.screens.has(screenId)) {
        console.error(`No screen registered for id: ${screenId}`);
        return;
      }
      if (HAC.TTS) HAC.TTS.stop();
      if (HAC.Audio) HAC.Audio.stopVO();
      if (HAC.Backgrounds) HAC.Backgrounds.applyBackground(screenId);
      // Clean up any body-mounted CRM overlay left open by navigation
      const orphan = document.querySelector('.crm-backdrop');
      if (orphan && orphan.parentNode) orphan.parentNode.parentNode && orphan.parentNode.parentNode.removeChild(orphan.parentNode);
      // Reset per-screen VO guards when leaving that screen
      if (screenId !== 'screen-38') { window._debriefVOPlayed = false; }
      HAC.shiftState.update('progress', { currentScreenId: screenId });
      this.render(screenId);
    }

    render(screenId) {
      const renderFn = this.screens.get(screenId);
      this.root.innerHTML = '';
      const node = renderFn(HAC.shiftState.get());
      this.root.appendChild(node);
      const heading = this.root.querySelector('[data-screen-heading]');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    }

    start() {
      const resumed = HAC.shiftState.tryResume();
      const screenId = resumed ? HAC.shiftState.get().progress.currentScreenId : 'screen-01';
      if (HAC.Backgrounds) HAC.Backgrounds.applyBackground(screenId);
      this.render(screenId);
    }
  }

  HAC.Router = Router;
})(window.HAC);

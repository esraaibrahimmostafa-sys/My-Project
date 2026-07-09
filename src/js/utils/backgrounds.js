/**
 * BACKGROUND SCENE SYSTEM
 * Source: Screen Composition Library — full scene mapping per screen.
 *
 * Scenes derived from pixel analysis of the 16 provided background images:
 *   RESTAURANT_EVENING  → bg_01 (dark, warm), bg_02 (lighter, warm)
 *   NIGHT_DARK          → bg_06, bg_10, bg_14
 *   INTERIOR_MEDIUM     → bg_05, bg_08, bg_11, bg_12
 *   DARK_INTERIOR       → bg_07, bg_09
 *   OFFICE_COOL         → bg_13, bg_15, bg_58
 *
 * Backgrounds are applied as a fixed full-bleed layer BEHIND the HTML
 * canvas. All functional UI (decisions, CRM, header) sits untouched
 * above it. Text readability always wins — every background is blurred
 * (8px Gaussian via CSS backdrop-filter) to prevent visual competition
 * with content. Screens needing full atmospheric impact get blur: 0.
 *
 * The Composition Library rule: backgrounds are not decorative — they
 * communicate context. Each scene reinforces the emotional register of
 * that moment without requiring any instructional redesign.
 */

(function (HAC) {
  const BG = 'assets/images/backgrounds/';
  const FIN = 'assets/images/backgrounds/final/';

  // New high-resolution single-scene backgrounds (1672×941), one per
  // environment, delivered and mapped per the final delivery spec.
  const OPEN_CONTACT   = FIN + 'bg_open_contact_center_standard.png';
  const WORKSTATION    = FIN + 'bg_customer_support_workstation_standard.png';
  const CRM_WORKSPACE  = FIN + 'bg_crm_investigation_workspace_standard.png';
  const PHONE_SUPPORT  = FIN + 'bg_live_phone_support_workspace_standard.png';
  const LOBBY          = FIN + 'bg_customer_service_lobby_standard.png';
  const RESTAURANT     = FIN + 'bg_restaurant_payment_crisis_standard.png';
  const DASHBOARD      = FIN + 'bg_end_of_shift_dashboard_standard.png';
  const REFLECTION     = FIN + 'bg_quiet_reflection_debrief_standard.png';

  /**
   * Scene-to-image mapping — final high-res backgrounds mapped exactly
   * per the delivery spec. Blur kept 0–4px (never > 6); overlays are a
   * subtle navy tint (0.12–0.22) purely for text legibility, never enough
   * to muddy the environment.
   */
  const SCREEN_BACKGROUNDS = {
    // ACT 0 — Setup & Mindset (Open Contact Center)
    'screen-01': { src: OPEN_CONTACT, blur: 0, overlay: 'rgba(11,18,32,0.22)' },
    'screen-02': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-03': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-04': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-05': { src: WORKSTATION,  blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-06': { src: WORKSTATION,  blur: 0, overlay: 'rgba(11,18,32,0.12)' },
    'screen-07': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-08': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-09': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },

    // ACT 1 — Robert / Billing Call
    'screen-10': { src: CRM_WORKSPACE, blur: 2, overlay: 'rgba(11,18,32,0.16)' },
    'screen-12': { src: WORKSTATION,   blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-13': { src: PHONE_SUPPORT, blur: 0, overlay: 'rgba(11,18,32,0.18)' },
    'screen-14': { src: PHONE_SUPPORT, blur: 0, overlay: 'rgba(11,18,32,0.16)' },
    'screen-15': { src: PHONE_SUPPORT, blur: 2, overlay: 'rgba(11,18,32,0.20)' },
    'screen-16': { src: OPEN_CONTACT,  blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-17': { src: OPEN_CONTACT,  blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-18': { src: WORKSTATION,   blur: 2, overlay: 'rgba(11,18,32,0.14)' },

    // ACT 2 — Diane / Public Lobby
    'screen-19': { src: LOBBY, blur: 2, overlay: 'rgba(11,18,32,0.17)' },
    'screen-20': { src: LOBBY, blur: 0, overlay: 'rgba(11,18,32,0.13)' },
    'screen-21': { src: LOBBY, blur: 2, overlay: 'rgba(11,18,32,0.19)' },
    'screen-22': { src: LOBBY, blur: 4, overlay: 'rgba(11,18,32,0.16)' },

    // ACT 3 — Mark / Live Chat (Workstation)
    'screen-23': { src: WORKSTATION, blur: 2, overlay: 'rgba(11,18,32,0.18)' },
    'screen-24': { src: WORKSTATION, blur: 0, overlay: 'rgba(11,18,32,0.16)' },
    'screen-25': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },

    // ACT 4 — Sandra / Restaurant Payment Crisis
    'screen-26': { src: RESTAURANT, blur: 0, overlay: 'rgba(11,18,32,0.20)' },
    'screen-27': { src: RESTAURANT, blur: 0, overlay: 'rgba(11,18,32,0.17)' },
    'screen-29': { src: RESTAURANT, blur: 0, overlay: 'rgba(11,18,32,0.19)' },
    'screen-30': { src: RESTAURANT, blur: 0, overlay: 'rgba(11,18,32,0.22)' },
    'screen-31': { src: RESTAURANT, blur: 0, overlay: 'rgba(11,18,32,0.14)' },

    // ENDINGS (Open Contact Center)
    'screen-32a': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.10)' },
    'screen-32b': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.12)' },
    'screen-32c': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-32d': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(120,60,30,0.14)' },
    'screen-32e': { src: OPEN_CONTACT, blur: 3, overlay: 'rgba(14,16,28,0.30)' },

    // END OF SHIFT REVIEW
    'screen-33': { src: DASHBOARD,   blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-34': { src: DASHBOARD,   blur: 2, overlay: 'rgba(11,18,32,0.15)' },
    'screen-35': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-36': { src: WORKSTATION, blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-37': { src: DASHBOARD,   blur: 2, overlay: 'rgba(11,18,32,0.12)' },
    'screen-38': { src: REFLECTION,  blur: 2, overlay: 'rgba(11,18,32,0.14)' },
    'screen-39': { src: REFLECTION,  blur: 2, overlay: 'rgba(11,18,32,0.13)' },
    'screen-40': { src: OPEN_CONTACT, blur: 2, overlay: 'rgba(11,18,32,0.12)' },
  };

  let backdropEl = null;
  let overlayEl  = null;
  let currentSrc = null;

  function getOrCreateLayers() {
    if (!backdropEl) {
      backdropEl = document.createElement('div');
      backdropEl.id = 'scene-backdrop';
      backdropEl.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:-1',
        'background-size:cover', 'background-position:center', 'background-repeat:no-repeat',
        'transition:opacity 600ms ease-in-out',
        'pointer-events:none',
      ].join(';');

      overlayEl = document.createElement('div');
      overlayEl.id = 'scene-overlay';
      overlayEl.style.cssText = [
        'position:fixed', 'inset:0', 'z-index:-1',
        'transition:background-color 600ms ease-in-out,backdrop-filter 600ms ease-in-out',
        'pointer-events:none',
      ].join(';');

      document.body.insertBefore(backdropEl, document.body.firstChild);
      document.body.insertBefore(overlayEl, document.body.children[1]);
    }
    return { backdropEl, overlayEl };
  }

  /**
   * Apply the correct background for a given screen ID.
   * Called by router.goTo() and router.start() on every navigation.
   */
  function applyBackground(screenId) {
    const config = SCREEN_BACKGROUNDS[screenId];
    const { backdropEl, overlayEl } = getOrCreateLayers();

    if (!config) return; // no background defined — keep previous

    // Update blur + overlay colour via CSS transition
    const blurVal = config.blur > 0 ? `blur(${config.blur}px)` : 'none';
    overlayEl.style.backdropFilter = blurVal;
    overlayEl.style.webkitBackdropFilter = blurVal;
    overlayEl.style.backgroundColor = config.overlay || 'transparent';

    if (config.src === currentSrc) return; // same image, just overlay changed

    if (!currentSrc) {
      // First load — set instantly, no fade
      backdropEl.style.backgroundImage = `url('${config.src}')`;
      backdropEl.style.opacity = '1';
      currentSrc = config.src;
    } else {
      // Cross-fade: fade out → swap → fade in
      backdropEl.style.transition = 'opacity 400ms ease-in-out';
      backdropEl.style.opacity = '0';
      setTimeout(() => {
        backdropEl.style.backgroundImage = `url('${config.src}')`;
        backdropEl.style.opacity = '1';
        currentSrc = config.src;
      }, 200); // swap mid-fade for smooth transition
    }
  }

  HAC.Backgrounds = { applyBackground };
})(window.HAC);

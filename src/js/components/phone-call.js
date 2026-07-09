/**
 * PHONE CALL PRESENCE COMPONENT
 * Source: Blueprint §3.5, immersion pass
 *
 * Deliberately does NOT add hold/mute/transfer — Phase 5 §6 confirmed
 * these have no attached learning objective in this course, and adding
 * functional telephony controls would be scope creep with no instructional
 * payoff. What this DOES add: a believable ring -> answer -> active-call
 * sequence, since that transition was previously just static text
 * ("The call is connecting.") with no sense of an actual call happening.
 */

(function (HAC) {
  const { div, span, button } = HAC.dom;

  /**
   * @param {object} config
   *   callerName, callerMeta - text shown during ringing/connecting
   *   onAnswered: () => void - fires after the ring->answer transition completes
   *   ringDurationMs - how long the ringing state holds before auto-transitioning
   */
  function renderIncomingCall(config) {
    const { callerName, callerMeta, onAnswered, ringDurationMs = 1800 } = config;

    const container = div({ class: 'phone-call phone-call--ringing' }, [
      div({ class: 'phone-call__ring-icon', 'aria-hidden': 'true' }, '📞'),
      div({ class: 'phone-call__status' }, 'Incoming call...'),
      div({ class: 'phone-call__caller' }, callerName),
      callerMeta ? div({ class: 'phone-call__caller' }, callerMeta) : null,
    ]);

    if (HAC.Audio) HAC.Audio.play('phone-ring');

    setTimeout(() => {
      container.classList.remove('phone-call--ringing');
      if (HAC.Audio) { HAC.Audio.stop('phone-ring'); HAC.Audio.play('phone-connect'); }
      const statusEl = container.querySelector('.phone-call__status');
      const iconEl = container.querySelector('.phone-call__ring-icon');
      if (statusEl) statusEl.textContent = 'Connecting...';
      if (iconEl) iconEl.textContent = '🔗';
      setTimeout(() => {
        if (onAnswered) onAnswered();
      }, 500);
    }, ringDurationMs);

    return container;
  }

  /**
   * A small persistent "live call" badge to place at the top of a
   * call-scenario screen once connected — communicates "this is an
   * active call" without building functional telephony chrome.
   */
  function renderActiveCallBadge(label) {
    return span({ class: 'phone-call__active-badge' }, [
      span({ class: 'phone-call__active-dot', 'aria-hidden': 'true' }),
      span({}, label || 'Call in progress'),
    ]);
  }

  HAC.PhoneCall = { renderIncomingCall, renderActiveCallBadge };
})(window.HAC);

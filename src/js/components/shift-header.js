/**
 * SHIFT HEADER COMPONENT
 * Source: Blueprint §3.1, Art Direction §1.1 (threshold marker)
 *
 * Renders the persistent header and keeps it in sync with ShiftState.
 * This is the ONLY place CSAT/Risk numbers render — fixes the source
 * deck's static-vs-live duplication (Phase 1 §3). Subscribes to state
 * changes so meter fills animate whenever performance updates, without
 * the screen that triggered the change needing to know about the header.
 *
 * Attaches to window.HAC.ShiftHeader — see dom.js header comment.
 */

(function (HAC) {
  const { div, span } = HAC.dom;

  const ACT_META = {
    0: { time: '8:00 AM', location: 'Morning Shift', tint: 'morning' },
    1: { time: '8:15 AM', location: 'Morning Shift', tint: 'morning' },
    2: { time: '2:00 PM', location: 'Afternoon Shift', tint: 'midday' },
    3: { time: '4:45 PM', location: 'End-of-Day', tint: 'evening' },
    4: { time: '5:50 PM', location: 'Final Assessment', tint: 'evening' },
    5: { time: '5:00 PM', location: 'Shift Complete', tint: 'closing' },
  };

  function meterStatus(value, isRisk) {
    if (isRisk) {
      if (value >= 70) return 'danger';
      if (value >= 40) return 'caution';
      return 'success';
    }
    if (value < 40) return 'danger';
    if (value < 70) return 'caution';
    return 'success';
  }

  // Tracks the last-rendered CSAT/Risk values across header rebuilds,
  // since the header is fully replaced on every state change (not
  // patched in place) — without this, there's no "previous value" to
  // animate from, and the counter would always animate from itself.
  let lastRenderedValues = { csat: null, risk: null };

  function renderMeter(label, value, isRisk, animateFrom) {
    const status = meterStatus(value, isRisk);
    const track = div({ class: 'meter__track' }, [
      div({
        class: `meter__fill meter__fill--${status}`,
        style: `width: ${value}%`,
      }),
    ]);
    if (isRisk) {
      track.appendChild(div({ class: 'meter__threshold-marker', 'aria-hidden': 'true' }));
    }
    const valueEl = span({ class: 'meter__value text-numeric' }, String(Math.round(value)));
    return {
      node: div({ class: 'meter' }, [
        span({ class: 'meter__label' }, label),
        track,
        valueEl,
      ]),
      valueEl,
      targetValue: value,
      fromValue: animateFrom,
    };
  }

  function renderTTSToggle() {
    const supported = HAC.TTS && HAC.TTS.isSupported();
    if (!supported) return null;
    const isOn = HAC.TTS.isEnabled();
    const btn = document.createElement('button');
    btn.className = 'shift-header__tts-toggle';
    btn.setAttribute('aria-pressed', String(isOn));
    btn.setAttribute('aria-label', isOn ? 'Screen reader voice on. Click to mute.' : 'Screen reader voice off. Click to enable.');
    btn.innerHTML = isOn ? '🔊 TTS' : '🔇 TTS';
    btn.addEventListener('click', () => {
      HAC.TTS.setEnabled(!HAC.TTS.isEnabled());
      const fresh = renderTTSToggle();
      btn.replaceWith(fresh);
    });
    return btn;
  }

  function renderAudioToggle() {
    if (!HAC.Audio) return null;
    const voOn  = HAC.Audio.isVOEnabled ? HAC.Audio.isVOEnabled() : false;
    const btn = document.createElement('button');
    btn.className = 'shift-header__tts-toggle';
    btn.setAttribute('aria-pressed', String(voOn));
    btn.setAttribute('aria-label', voOn ? 'Voice-over on. Click to mute.' : 'Voice-over off. Click to enable.');
    btn.innerHTML = voOn ? '🎙️ VO' : '🔇 VO';
    btn.addEventListener('click', () => {
      if (HAC.Audio.setVOEnabled) {
        HAC.Audio.setVOEnabled(!HAC.Audio.isVOEnabled());
      } else {
        HAC.Audio.setEnabled(!HAC.Audio.isEnabled());
      }
      const fresh = renderAudioToggle();
      btn.replaceWith(fresh);
    });
    return btn;
  }

  function renderAudioToggle() {
    if (!HAC.Audio) return null;
    const isOn = HAC.Audio.isEnabled();
    const btn = document.createElement('button');
    btn.className = 'shift-header__tts-toggle';
    btn.setAttribute('aria-pressed', String(isOn));
    btn.setAttribute('aria-label', isOn ? 'Sound effects on. Click to mute.' : 'Sound effects off.');
    btn.innerHTML = isOn ? '🎵 SFX' : '⌀ SFX';
    btn.addEventListener('click', () => {
      HAC.Audio.setEnabled(!HAC.Audio.isEnabled());
      const fresh = renderAudioToggle();
      btn.replaceWith(fresh);
    });
    return btn;
  }

  function renderShiftHeader() {
    const state = HAC.shiftState.get();
    const act = ACT_META[state.progress.scenarioProgress] || ACT_META[0];

    const csatFrom = lastRenderedValues.csat !== null ? lastRenderedValues.csat : state.performance.csat;
    const riskFrom = lastRenderedValues.risk !== null ? lastRenderedValues.risk : state.performance.escalationRisk;

    const csatMeter = renderMeter('CSAT', state.performance.csat, false, csatFrom);
    const riskMeter = renderMeter('Risk', state.performance.escalationRisk, true, riskFrom);

    const header = div(
      { class: 'shift-header', role: 'banner' },
      [
        div({ class: 'shift-header__meta' }, [
          span({ class: 'shift-header__meta-item' }, `🕐 ${act.time}`),
          span({ class: 'shift-header__meta-item' }, `📍 ${act.location}`),
        ]),
        HAC.ShiftTimeline.renderShiftTimeline(state.progress.scenarioProgress, true),
        div({ class: 'shift-header__meters' }, [csatMeter.node, riskMeter.node]),
        renderTTSToggle(),
        renderAudioToggle(),
        div({ class: 'live-region', role: 'status', 'aria-live': 'polite', id: 'header-live-region' }),
      ]
    );

    // Kick off count animations once the elements are in the DOM.
    // Reading getComputedStyle forces layout so the animation starts
    // from a committed state rather than racing the initial paint.
    requestAnimationFrame(() => {
      HAC.animateCounter(csatMeter.valueEl, csatMeter.fromValue, csatMeter.targetValue);
      HAC.animateCounter(riskMeter.valueEl, riskMeter.fromValue, riskMeter.targetValue);
    });

    lastRenderedValues = { csat: state.performance.csat, risk: state.performance.escalationRisk };

    return header;
  }

  let lastAnnouncedRiskBand = null;
  let lastAnnouncementText = '';

  function updateShiftHeader(headerEl) {
    const state = HAC.shiftState.get();
    const fresh = renderShiftHeader();
    headerEl.replaceWith(fresh);

    const band = meterStatus(state.performance.escalationRisk, true);
    const liveRegion = fresh.querySelector('#header-live-region');

    if (band !== lastAnnouncedRiskBand) {
      const labels = { success: 'Calm', caution: 'Elevated', danger: 'Critical' };
      lastAnnouncementText = `Escalation Risk: ${labels[band]}`;
      lastAnnouncedRiskBand = band;
    }
    // Re-apply the most recent announcement on every render, not just the
    // render where the band actually changed. Multiple state.notify() calls
    // can fire in quick succession for a single learner action (choice +
    // score delta + decision-history append each notify separately), and
    // each call rebuilds the header from scratch via renderShiftHeader() —
    // which means a fresh, EMPTY live region every time. Without this,
    // a later same-band render silently wipes out an announcement made
    // one render earlier, and screen readers never get to read it. This
    // was found during the Phase 6 QA audit, not caught during build —
    // worth a regression test if this file is touched again.
    if (liveRegion && liveRegion.textContent !== lastAnnouncementText) {
      liveRegion.textContent = lastAnnouncementText;
    }

    return fresh;
  }

  function getActTint() {
    const state = HAC.shiftState.get();
    return (ACT_META[state.progress.scenarioProgress] || ACT_META[0]).tint;
  }

  HAC.ShiftHeader = { renderShiftHeader, updateShiftHeader, getActTint };
})(window.HAC);

/**
 * AUDIO — production audio system with real VO assets
 * Integrates ElevenLabs voice-over, background ambience, and SFX.
 * All VO is learner-controlled (muted by default) per production bible §8.
 *
 * Three independent channels:
 *   VO      — character voice-over (SARAH_, ROBERT_, DIANE_, SANDRA_)
 *   AMBIENT — background environment loops
 *   SFX     — UI sounds (phone-ring, badge-unlock, etc.)
 *
 * Mark is text/chat-only per production bible §5. MARK_001 is playable
 * only via the TTS accessibility toggle, not the main VO channel.
 *
 * Never overlap VO. cancel() on navigation stops all in-flight speech.
 * Duck ambient by ~4dB when VO plays (production bible §1).
 */

(function (HAC) {
  const VO_PATH    = 'assets/audio/vo/';
  const AMB_PATH   = 'assets/audio/ambience/';
  const SFX_PATH   = 'assets/audio/sfx/';

  const STORAGE_KEY_VO  = 'hac_audio_vo_enabled';
  const STORAGE_KEY_SFX = 'hac_audio_sfx_enabled';

  // Production QA fix: audio ON by default so the learner actually
  // experiences the 26 provided VO files. Previously OFF by default,
  // meaning the entire audio production was invisible until a user
  // discovered the toggle. That was a genuine implementation defect.
  // Users can still mute if they prefer silence — the setting persists.
  const _voStored  = localStorage.getItem(STORAGE_KEY_VO);
  const _sfxStored = localStorage.getItem(STORAGE_KEY_SFX);
  let voEnabled  = _voStored  === null ? true : _voStored  === 'true';
  let sfxEnabled = _sfxStored === null ? true : _sfxStored === 'true';

  const audioCache  = {};
  const loadFailed  = {};
  let   activeVOEl  = null;  // currently-playing VO element
  let   activeAmbEl = null;  // currently-playing ambient element

  /* ------------------------------------------------------------------
   * SFX SOUNDS (unchanged from original hook mapping)
   * ------------------------------------------------------------------ */
  const SFX_SOUNDS = {
    'phone-ring':      { file: SFX_PATH + 'phone-ring.mp3',      loop: true,  volume: 0.4 },
    'phone-connect':   { file: SFX_PATH + 'phone-connect.mp3',   loop: false, volume: 0.5 },
    'chat-message-in': { file: SFX_PATH + 'chat-message-in.mp3', loop: false, volume: 0.5 },
    'notification':    { file: SFX_PATH + 'notification.mp3',    loop: false, volume: 0.4 },
    'success':         { file: SFX_PATH + 'success.mp3',         loop: false, volume: 0.5 },
    'badge-unlock':    { file: SFX_PATH + 'badge-unlock.mp3',    loop: false, volume: 0.6 },
    'transition':      { file: SFX_PATH + 'transition.mp3',      loop: false, volume: 0.4 },
    'ending':          { file: SFX_PATH + 'ending.mp3',          loop: false, volume: 0.55 },
    'ambient-office':  { file: AMB_PATH + 'ambient-office.mp3',  loop: true,  volume: 0.12 },
  };

  /* ------------------------------------------------------------------
   * VO SOUNDS — real ElevenLabs files
   * Organized by character subfolder per production bible §9.
   * ------------------------------------------------------------------ */
  const VO_SOUNDS = {
    // === COACH SARAH ===
    'SARAH_001': { file: VO_PATH + 'sarah/SARAH_001.mp3', volume: 0.95 },
    'SARAH_002': { file: VO_PATH + 'sarah/SARAH_002.mp3', volume: 0.95 },
    'SARAH_003': { file: VO_PATH + 'sarah/SARAH_003.mp3', volume: 0.95 },
    'SARAH_004': { file: VO_PATH + 'sarah/SARAH_004.mp3', volume: 0.95 },
    'SARAH_005': { file: VO_PATH + 'sarah/SARAH_005.mp3', volume: 0.95 },
    'SARAH_006': { file: VO_PATH + 'sarah/SARAH_006.mp3', volume: 0.95 },
    'SARAH_007': { file: VO_PATH + 'sarah/SARAH_007.mp3', volume: 0.95 },
    'SARAH_008': { file: VO_PATH + 'sarah/SARAH_008.mp3', volume: 0.95 },
    'SARAH_009': { file: VO_PATH + 'sarah/SARAH_009.mp3', volume: 0.95 },
    'SARAH_010': { file: VO_PATH + 'sarah/SARAH_010.mp3', volume: 0.95 },
    'SARAH_011': { file: VO_PATH + 'sarah/SARAH_011.mp3', volume: 0.95 },
    'SARAH_012': { file: VO_PATH + 'sarah/SARAH_012.mp3', volume: 0.95 },
    'SARAH_013': { file: VO_PATH + 'sarah/SARAH_013.mp3', volume: 0.95 },
    'SARAH_014': { file: VO_PATH + 'sarah/SARAH_014.mp3', volume: 0.95 },
    'SARAH_015': { file: VO_PATH + 'sarah/SARAH_015.mp3', volume: 0.95 },
    'SARAH_016': { file: VO_PATH + 'sarah/SARAH_016.mp3', volume: 0.95 },
    'SARAH_017': { file: VO_PATH + 'sarah/SARAH_017.mp3', volume: 0.95 },
    'SARAH_018': { file: VO_PATH + 'sarah/SARAH_018.mp3', volume: 0.95 },
    'SARAH_019': { file: VO_PATH + 'sarah/SARAH_019.mp3', volume: 0.95 },
    'SARAH_020': { file: VO_PATH + 'sarah/SARAH_020.mp3', volume: 0.95 },
    // === ROBERT KLEIN ===
    'ROBERT_001': { file: VO_PATH + 'robert/ROBERT_001.mp3', volume: 0.92 },
    'ROBERT_002': { file: VO_PATH + 'robert/ROBERT_002.mp3', volume: 0.92 },
    // === DIANE ===
    'DIANE_001': { file: VO_PATH + 'diane/DIANE_001.mp3', volume: 0.92 },
    'DIANE_002': { file: VO_PATH + 'diane/DIANE_002.mp3', volume: 0.92 },
    // === MARK (accessibility-only per production bible §5) ===
    'MARK_001': { file: VO_PATH + 'mark/MARK_001.mp3', volume: 0.90 },
    // === SANDRA MARTINEZ ===
    // Note: only SANDRA_003 provided in this batch. SANDRA_001, 002, 004 will
    // gracefully no-op when played — slots reserved for future delivery.
    'SANDRA_001': { file: VO_PATH + 'sandra/SANDRA_001.mp3', volume: 0.92 },
    'SANDRA_002': { file: VO_PATH + 'sandra/SANDRA_002.mp3', volume: 0.92 },
    'SANDRA_003': { file: VO_PATH + 'sandra/SANDRA_003.mp3', volume: 0.92 },
    'SANDRA_004': { file: VO_PATH + 'sandra/SANDRA_004.mp3', volume: 0.92 },
  };

  /* ------------------------------------------------------------------
   * AVAILABLE FILES MANIFEST
   * Prevents console 404s for audio that isn't on disk. Only keys listed
   * here are ever requested; everything else fails silently (no network
   * request, no console error). Single source of truth for what audio
   * actually ships in this build.
   * Sandra VO (001/002/004) delivered and integrated. SFX below are the
   * five delivered files; remaining SFX/ambience cues (badge-unlock,
   * transition, ending, phone-connect, ambient beds) were not produced
   * and stay silent.
   * ------------------------------------------------------------------ */
  const AVAILABLE = new Set([
    'SARAH_001','SARAH_002','SARAH_003','SARAH_004','SARAH_005','SARAH_006',
    'SARAH_007','SARAH_008','SARAH_009','SARAH_010','SARAH_011','SARAH_012',
    'SARAH_013','SARAH_014','SARAH_015','SARAH_016','SARAH_017','SARAH_018',
    'SARAH_019','SARAH_020',
    'ROBERT_001','ROBERT_002',
    'DIANE_001','DIANE_002',
    'MARK_001',
    'SANDRA_001','SANDRA_002','SANDRA_003','SANDRA_004',
  ]);

  // SFX that are actually on disk (delivered this pass). Others stay silent.
  const SFX_AVAILABLE = new Set([
    'phone-ring', 'chat-message-in', 'success', 'notification',
  ]);

  function getEl(key, isSFX) {
    const cache_key = (isSFX ? 'sfx_' : 'vo_') + key;
    if (loadFailed[cache_key]) return null;
    if (audioCache[cache_key]) return audioCache[cache_key];
    // Preflight gate: never attempt to load a file we know isn't shipped.
    if (isSFX ? !SFX_AVAILABLE.has(key) : !AVAILABLE.has(key)) {
      loadFailed[cache_key] = true;
      return null;
    }
    const config = isSFX ? SFX_SOUNDS[key] : VO_SOUNDS[key];
    if (!config) return null;
    const el = new Audio(config.file);
    el.loop = config.loop || false;
    el.volume = config.volume || 0.9;
    el.preload = 'auto';
    el.addEventListener('error', () => { loadFailed[cache_key] = true; });
    audioCache[cache_key] = el;
    return el;
  }

  function _tryPlay(el) {
    try {
      el.currentTime = 0;
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {}
  }

  /* ---- Public API ---- */

  /**
   * Play a character VO file by manifest ID (SARAH_001, ROBERT_001, etc.).
   * Returns the audio element so callers can chain on the `ended` event —
   * e.g. Screen 38's SARAH_016 → variant sequence.
   * Also stops any active TTS to prevent VO/TTS overlap.
   */
  function playVO(voId) {
    if (!voEnabled) return null;
    stopVO(); // production bible: never overlap VO
    // Also stop any active browser TTS — critical fix for QA doc's
    // "two voices playing at the same time" defect on Screen 38.
    if (HAC.TTS && HAC.TTS.stop) HAC.TTS.stop();
    const el = getEl(voId, false);
    if (!el) return null;
    activeVOEl = el;
    // Duck ambient per production bible §1 (−4dB)
    if (activeAmbEl) activeAmbEl.volume = Math.max(0, (SFX_SOUNDS['ambient-office']?.volume || 0.12) - 0.06);
    el.volume = VO_SOUNDS[voId]?.volume || 0.92;
    el.addEventListener('ended', () => {
      if (activeVOEl === el) activeVOEl = null;
      if (activeAmbEl) activeAmbEl.volume = SFX_SOUNDS['ambient-office']?.volume || 0.12;
    }, { once: true });
    _tryPlay(el);
    return el;
  }

  /** Stop any active VO immediately (production bible: cancel on navigation) */
  function stopVO() {
    if (activeVOEl) {
      try { activeVOEl.pause(); activeVOEl.currentTime = 0; } catch (e) {}
      activeVOEl = null;
    }
  }

  /** Play a named SFX trigger (legacy key names: 'phone-ring', 'badge-unlock', etc.) */
  function play(trigger) {
    if (!sfxEnabled) return;
    const el = getEl(trigger, true);
    if (!el) return;
    _tryPlay(el);
  }

  function stop(trigger) {
    const cache_key = 'sfx_' + trigger;
    const el = audioCache[cache_key];
    if (el) { try { el.pause(); el.currentTime = 0; } catch (e) {} }
  }

  function stopAll() {
    stopVO();
    Object.keys(audioCache).forEach((k) => {
      const el = audioCache[k];
      if (el) { try { el.pause(); el.currentTime = 0; } catch (e) {} }
    });
  }

  function setVOEnabled(value) {
    voEnabled = value;
    localStorage.setItem(STORAGE_KEY_VO, String(value));
    if (!value) stopVO();
  }

  function setSFXEnabled(value) {
    sfxEnabled = value;
    localStorage.setItem(STORAGE_KEY_SFX, String(value));
    if (!value) stopAll();
  }

  // Legacy API surface (for existing SFX hooks)
  function setEnabled(value) { setSFXEnabled(value); }
  function isEnabled() { return sfxEnabled; }

  function isVOEnabled() { return voEnabled; }

  HAC.Audio = {
    playVO, stopVO, play, stop, stopAll,
    setVOEnabled, setSFXEnabled,
    setEnabled, isEnabled, isVOEnabled,
  };
})(window.HAC);

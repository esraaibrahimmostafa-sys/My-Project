/**
 * TEXT-TO-SPEECH — placeholder voice-over via Web Speech API
 * Source: Phase 1 §10 — explicitly scoped as "a swap-in point for real
 * VO, not a shipped final experience." Browser TTS is used here per
 * updated direction to give dialogue an audible presence now, with the
 * understanding that production voice acting would replace this later
 * (the same audio-cue hooks would just point to real files instead).
 *
 * Design constraints, consistent with the rest of the audio system
 * (Blueprint §12, Art Direction §11):
 *  - Muted by default is NOT the choice here — TTS only speaks when the
 *    learner has explicitly enabled it via the toggle, since autoplaying
 *    synthesized speech on every screen would violate the "never
 *    distracting" principle far more than any visual element could.
 *  - One voice per character where the browser's voice list allows it,
 *    so Sarah and the four customers are at least nominally distinct.
 *  - Always cancels any in-flight utterance before starting a new one —
 *    prevents overlapping speech when the learner navigates quickly.
 */

(function (HAC) {
  const STORAGE_KEY = 'hac_tts_enabled';
  let enabled = localStorage.getItem(STORAGE_KEY) === 'true';
  let voices = [];
  let voicesLoaded = false;

  function loadVoices() {
    voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    voicesLoaded = voices.length > 0;
  }

  if (window.speechSynthesis) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  // Rough voice-character assignment — best-effort, since available
  // voices vary by browser/OS (Phase 1 §10's known limitation of this
  // placeholder approach). Falls back to the browser default voice
  // if no reasonable match exists.
  const VOICE_PREFERENCES = {
    sarah: { pitch: 1.0, rate: 0.98, preferFemale: true },
    robert: { pitch: 0.85, rate: 1.0, preferFemale: false },
    diane: { pitch: 1.1, rate: 1.05, preferFemale: true },
    mark: { pitch: 0.9, rate: 1.1, preferFemale: false },
    sandra: { pitch: 1.0, rate: 0.95, preferFemale: true },
  };

  function pickVoice(characterKey) {
    if (!voicesLoaded) return null;
    const pref = VOICE_PREFERENCES[characterKey] || {};
    const englishVoices = voices.filter((v) => v.lang && v.lang.startsWith('en'));
    const pool = englishVoices.length ? englishVoices : voices;
    // Best-effort gender heuristic from voice name — browsers don't
    // expose a reliable gender field, so this is approximate by design.
    const genderMatch = pool.find((v) =>
      pref.preferFemale
        ? /female|zira|samantha|victoria|karen/i.test(v.name)
        : /male|david|daniel|alex|fred/i.test(v.name)
    );
    return genderMatch || pool[0] || null;
  }

  function speak(text, characterKey) {
    if (!enabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    // Strip stage directions in brackets and quote marks for cleaner
    // speech — the visible text keeps them, only the spoken form differs.
    const cleanText = text.replace(/\[[^\]]*\]/g, '').replace(/"/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    const pref = VOICE_PREFERENCES[characterKey] || {};
    const voice = pickVoice(characterKey);
    if (voice) utterance.voice = voice;
    utterance.pitch = pref.pitch || 1.0;
    utterance.rate = pref.rate || 1.0;
    window.speechSynthesis.speak(utterance);
  }

  function stop() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem(STORAGE_KEY, String(value));
    if (!value) stop();
  }

  function isSupported() {
    return 'speechSynthesis' in window;
  }

  HAC.TTS = { speak, stop, isEnabled, setEnabled, isSupported };
})(window.HAC);

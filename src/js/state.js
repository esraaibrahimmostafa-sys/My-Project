/**
 * STATE — Core state management
 * Source: Technical Blueprint §5 (State Management), §4 (Variables)
 *
 * GOVERNING PRINCIPLE (Blueprint §5.1): there is ONE shift-level state
 * object, not four scenario-level ones. Every screen reads from and
 * writes to this same object. This is what makes carry-forward screens
 * (19, 21, 30, 34) possible — each depends on state set an act or more
 * earlier. Do not refactor this into per-scenario state without re-reading
 * Blueprint §5.1 — that was explicitly identified as the highest-risk
 * architectural mistake this build could make.
 *
 * Attaches to window.HAC.shiftState — see dom.js header comment for why
 * this project uses a namespace pattern instead of ES modules.
 */

const STORAGE_KEY = 'hac_shift_state_v1';

/**
 * Returns a fresh ShiftState matching the shape specified in Blueprint §5.1.
 * Default values match Blueprint §4's variable tables exactly.
 */
function createInitialState() {
  return {
    learner: {
      name: '',
      precallConfidence: null,
      resetChoice: null,
    },
    performance: {
      csat: 75,
      escalationRisk: 15,
      peakEscalationRisk: 15,
      calmScore: 100,
      empathyScore: 0,
      resolveScore: 0,
      csatCeilingActive: {
        scenario1: null,
        scenario2: null,
      },
    },
    crm: {
      act1: {
        accountHistoryViewed: false,
        complaintsViewed: false,
        notesViewed: false,
        fullyReviewed: false,
      },
      act4: {
        pulled: false,
        thirdOccurrenceKnown: false,
      },
    },
    decisions: {
      dp1Choice: null,
      dp1Recovery: null,
      dp2Choice: null,
      dp2Recovery: null,
      dp3Choice: null,
      dpFA1Choice: null,
      dpFA2Choice: null,
      dpFA3Choice: null,
      dpFA4Choice: null,
      decisionHistory: [],
    },
    flags: {
      earFrameworkTaught: false,
      badgeBoundarySetter: false,
      recoveryArcOccurred: false,
      supervisorCalled: false,
      knowledgeCheck1Correct: false,
    },
    reflections: {
      act1: '',
      crossScenario: '',
      final: '',
    },
    progress: {
      scenarioProgress: 0,
      currentScreenId: 'screen-01',
      endingType: null,
    },
    meta: {
      saveTimestamp: null,
    },
  };
}

/**
 * ShiftState — singleton wrapper around the state object.
 * All reads/writes to shift state should go through this, not by
 * mutating a module-level object directly, so autosave and change
 * notification stay centralized.
 */
class ShiftStateManager {
  constructor() {
    this.state = createInitialState();
    this.listeners = [];
  }

  /** Subscribe to any state change. Returns an unsubscribe function. */
  subscribe(fn) {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  notify(changedPath) {
    this.listeners.forEach((fn) => fn(this.state, changedPath));
  }

  get() {
    return this.state;
  }

  /**
   * Deep-merge a partial update into state at the given dot path's parent,
   * e.g. update('performance', { csat: 70 }).
   * Kept intentionally simple (one level of nesting) — the ShiftState
   * shape (Blueprint §5.1) never needs deeper dynamic paths than this.
   */
  update(section, patch) {
    if (!(section in this.state)) {
      throw new Error(`Unknown state section: ${section}`);
    }
    this.state[section] = { ...this.state[section], ...patch };
    this.autosave();
    this.notify(section);
  }

  /** Nested update, e.g. updateNested('crm', 'act1', { notesViewed: true }) */
  updateNested(section, subsection, patch) {
    this.state[section] = {
      ...this.state[section],
      [subsection]: { ...this.state[section][subsection], ...patch },
    };
    this.autosave();
    this.notify(`${section}.${subsection}`);
  }

  /**
   * Append a decision to the live-growing history log.
   * Source: Blueprint §4.2 DecisionHistory[], and Phase 1 §20 improvement #2
   * — this log is visible from Screen 14 onward, not assembled retroactively.
   */
  appendDecision(entry) {
    this.state.decisions.decisionHistory = [
      ...this.state.decisions.decisionHistory,
      { ...entry, timestamp: Date.now() },
    ];
    this.autosave();
    this.notify('decisions.decisionHistory');
  }

  /**
   * Central scoring mutator. This is the ONLY place csat/escalationRisk
   * should be changed outside of initial state — every decision point
   * routes through here so ceiling logic (Blueprint §7.1) and peak-risk
   * tracking (Blueprint §4.1 PeakEscalationRisk) are never bypassed.
   *
   * @param {number} csatDelta
   * @param {number} riskDelta
   * @param {string|null} ceilingKey - 'scenario1' | 'scenario2' | null
   */
  applyScoreDelta(csatDelta, riskDelta, ceilingKey = null) {
    const perf = this.state.performance;
    let newCsat = perf.csat + csatDelta;

    // Ceiling logic — Blueprint §7.1. A bad opening caps the MAXIMUM
    // achievable CSAT for the rest of that scenario, not just the
    // current value. This must never be flattened into simple addition.
    const activeCeiling = ceilingKey
      ? perf.csatCeilingActive[ceilingKey]
      : (perf.csatCeilingActive.scenario1 ?? perf.csatCeilingActive.scenario2);

    if (activeCeiling !== null && activeCeiling !== undefined) {
      newCsat = Math.min(newCsat, activeCeiling);
    }
    newCsat = Math.max(0, Math.min(100, newCsat));

    const newRisk = Math.max(0, Math.min(100, perf.escalationRisk + riskDelta));
    const newPeakRisk = Math.max(perf.peakEscalationRisk, newRisk);

    // CalmScore derivation (Blueprint §7.2): decremented proportionally
    // to every positive risk delta, floor 0.
    const calmPenalty = riskDelta > 0 ? riskDelta * 0.8 : 0;
    const newCalmScore = Math.max(0, perf.calmScore - calmPenalty);

    this.state.performance = {
      ...perf,
      csat: newCsat,
      escalationRisk: newRisk,
      peakEscalationRisk: newPeakRisk,
      calmScore: newCalmScore,
    };

    // supervisorCalled flag (Blueprint §4.4) fires the instant peak crosses 70
    if (newPeakRisk >= 70 && !this.state.flags.supervisorCalled) {
      this.state.flags = { ...this.state.flags, supervisorCalled: true };
      this.notify('flags.supervisorCalled');
    }

    this.autosave();
    this.notify('performance');
  }

  /**
   * Set a scenario CSAT ceiling. Called only when a recovery branch is
   * entered (DP1=A or DP2=A per Blueprint §6.2, §6.3).
   */
  setCeiling(key, value) {
    this.state.performance.csatCeilingActive = {
      ...this.state.performance.csatCeilingActive,
      [key]: value,
    };
    this.state.flags.recoveryArcOccurred = true;
    this.autosave();
    this.notify('performance.csatCeilingActive');
  }

  /** Clear a scenario's ceiling on entering the next act (Blueprint §4.1 reset rules) */
  clearCeiling(key) {
    this.state.performance.csatCeilingActive = {
      ...this.state.performance.csatCeilingActive,
      [key]: null,
    };
    this.autosave();
  }

  incrementEmpathyScore(amount) {
    this.state.performance.empathyScore = Math.min(100, this.state.performance.empathyScore + amount);
    this.autosave();
    this.notify('performance.empathyScore');
  }

  incrementResolveScore(amount) {
    this.state.performance.resolveScore = Math.min(100, this.state.performance.resolveScore + amount);
    this.autosave();
    this.notify('performance.resolveScore');
  }

  autosave() {
    this.state.meta.saveTimestamp = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      // Storage can fail (private browsing, quota) — the experience should
      // continue in-memory even if persistence fails silently here.
      console.warn('Autosave failed:', e);
    }
  }

  /** Returns true if a saved session was found and restored. */
  tryResume() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const saved = JSON.parse(raw);
      this.state = saved;
      this.notify('*');
      return true;
    } catch (e) {
      console.warn('Resume failed:', e);
      return false;
    }
  }

  resetAll() {
    this.state = createInitialState();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // no-op
    }
    this.notify('*');
  }
}

// Singleton attach — one shift, one state object, per Blueprint §5.1.
window.HAC = window.HAC || {};
window.HAC.shiftState = new ShiftStateManager();
window.HAC.createInitialState = createInitialState;

// QA Critical Issue 5: learner name accessor with graceful fallback.
// The agent is never called "Jordan" in learner-facing text — the name
// the learner enters on Screen 05 is used everywhere, falling back to
// "You"/"the agent" when no name was provided.
window.HAC.learnerName = function (fallback) {
  const n = window.HAC.shiftState.get().learner.name;
  return (n && n.trim()) ? n.trim() : (fallback || 'You');
};

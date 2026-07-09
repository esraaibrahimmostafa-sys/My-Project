/**
 * SCREEN FLOW
 * Source: Blueprint §2 (Screen Inventory), §6 (Decision Tree), §6.6 (Ending Routing)
 *
 * This module owns the NAVIGATION GRAPH — which screen follows which,
 * including every conditional branch (recovery paths, CRM-gated dynamic
 * content, the priority-ordered ending routing). Screen content itself
 * plugs into this graph via the Router; this file is deliberately
 * content-agnostic — it only knows screen IDs and the conditions that
 * select between them.
 *
 * Keeping branching logic centralized here (rather than scattered inline
 * in each screen's button handler) is what makes the Blueprint §16 QA
 * checklist's routing tests possible to write and trust.
 *
 * Attaches to window.HAC.screenFlow — see dom.js header comment.
 */

(function (HAC) {

/**
 * Linear "what screen comes next" map for screens with exactly one
 * successor. Branching screens are handled by resolveBranch() below,
 * not listed here.
 */
const LINEAR_FLOW = {
  'screen-01': 'screen-02',
  'screen-02': 'screen-03',
  'screen-03': 'screen-04',
  'screen-04': 'screen-05',
  'screen-05': 'screen-06',
  'screen-06': 'screen-07',
  'screen-07': 'screen-08',
  'screen-08': 'screen-09',
  'screen-09': 'screen-10',
  'screen-10': 'screen-11', // CRM tab nav; "Continue to Call" from either tab -> screen-12
  'screen-11': 'screen-12',
  'screen-12': 'screen-13',
  'screen-13': 'screen-14',
  // screen-14 (DP1) branches — see resolveBranch
  'screen-15': 'screen-16', // recovery, regardless of A/B sub-choice
  'screen-16': 'screen-17', // Sarah diagnostic -> outcome artifact
  // screen-17 branches on risk level for artifact content, but always -> 18
  'screen-17': 'screen-18',
  'screen-18': 'screen-19',
  'screen-19': 'screen-20',
  // screen-20 (DP2) branches — see resolveBranch
  'screen-21': 'screen-22', // recovery -> knowledge check
  'screen-22': 'screen-23',
  'screen-23': 'screen-24',
  // screen-24 (DP3) — no recovery branch, always -> 25
  'screen-24': 'screen-25',
  'screen-25': 'screen-26',
  'screen-26': 'screen-27',
  'screen-27': 'screen-29', // DP-FA1 -> DP-FA2 (screen-28 CRM overlay is optional, returns to 27)
  'screen-28': 'screen-27', // CRM overlay always returns to the opening decision
  'screen-29': 'screen-30',
  'screen-30': 'screen-31',
  // screen-31 (DP-FA4) -> ending routing, see resolveBranch
  'screen-33': 'screen-34', // dashboard -> decision replay
  'screen-34': 'screen-35',
  'screen-35': 'screen-36',
  'screen-36': 'screen-37',
  'screen-37': 'screen-38',
  'screen-38': 'screen-39',
  'screen-39': 'screen-40',
};

/**
 * Branch resolvers — one per decision screen with conditional routing.
 * Each returns the next screen id given current ShiftState. This is the
 * executable form of Blueprint §6's decision-tree diagrams.
 */
const BRANCH_RESOLVERS = {
  'screen-14': () => {
    // DP1: A -> recovery required, B/C -> straight to Sarah diagnostic
    const choice = HAC.shiftState.get().decisions.dp1Choice;
    return choice === 'A' ? 'screen-15' : 'screen-16';
  },

  'screen-20': () => {
    // DP2: A -> recovery required, B/C -> knowledge check
    const choice = HAC.shiftState.get().decisions.dp2Choice;
    return choice === 'A' ? 'screen-21' : 'screen-22';
  },

  'screen-31': () => {
    // DP-FA4 is the FINAL scoring input (Blueprint §6.5) — compute
    // FinalScore and route to the correct ending screen. This is the
    // single most implementation-critical branch in the whole graph:
    // Ending 4's peak-risk check MUST be evaluated first, per Blueprint
    // §6.6's explicit note that a naive FinalScore-first chain breaks
    // the "forced — overrides later improvement" requirement.
    return resolveEnding();
  },
};

/**
 * FinalScore formula, Blueprint §7.3:
 *   FinalScore = (CSAT_final × 0.40) + (CalmScore × 0.20)
 *              + (EmpathyScore × 0.20) + (ResolveScore × 0.20)
 */
function computeFinalScore() {
  const perf = HAC.shiftState.get().performance;
  return (
    perf.csat * 0.40 +
    perf.calmScore * 0.20 +
    perf.empathyScore * 0.20 +
    perf.resolveScore * 0.20
  );
}

/**
 * Ending routing, Blueprint §6.6. Priority order is load-bearing:
 * Ending 4's peak-risk check runs FIRST and overrides every other
 * branch, exactly matching the source deck's "forced" specification.
 * Do not reorder this without re-reading Blueprint §6.6.
 */
function resolveEnding() {
  const state = HAC.shiftState.get();
  const finalScore = computeFinalScore();
  const peakRisk = state.performance.peakEscalationRisk;
  const recoveryOccurred = state.flags.recoveryArcOccurred;

  HAC.shiftState.update('progress', { endingType: null }); // cleared before recompute, set below

  let ending;
  if (peakRisk >= 70) {
    ending = 4; // Escalated to Supervisor — forced, overrides all else
  } else if (finalScore < 70) {
    ending = 5; // Customer Lost
  } else if (finalScore >= 90 && peakRisk < 40) {
    ending = 1; // Customer Retained
  } else if (finalScore >= 70 && finalScore <= 89 && recoveryOccurred) {
    ending = 2; // Service Recovery Success
  } else {
    ending = 3; // Customer Retained, Reduced Trust
  }

  HAC.shiftState.update('progress', { endingType: ending });
  return `screen-32${String.fromCharCode(96 + ending)}`; // 1->32a, 2->32b, etc.
}

/**
 * Public entry point: given the current screen, return the next screen id.
 * Router.goTo() calls this rather than screens hardcoding "next" targets,
 * so the branching logic stays in exactly one place.
 */
function getNextScreen(currentScreenId) {
  if (BRANCH_RESOLVERS[currentScreenId]) {
    return BRANCH_RESOLVERS[currentScreenId]();
  }
  if (LINEAR_FLOW[currentScreenId]) {
    return LINEAR_FLOW[currentScreenId];
  }
  console.error(`No flow defined for screen: ${currentScreenId}`);
  return currentScreenId; // fail safe: stay put rather than crash navigation
}

/**
 * Ending-screen "continue" always goes to the dashboard (Blueprint §2,
 * Screens 32a-e -> Screen 33), regardless of which ending played.
 */
function getScreenAfterEnding() {
  return 'screen-33';
}

  HAC.screenFlow = {
    getNextScreen,
    resolveEnding,
    computeFinalScore,
    getScreenAfterEnding,
  };
})(window.HAC);

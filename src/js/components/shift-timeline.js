/**
 * SHIFT TIMELINE COMPONENT
 * Source: Blueprint §3.9
 * The 5-stop horizontal timeline introduced at Screen 09 (full labeled
 * version), persists in condensed form (dots only) as the header's
 * "current act" indicator for the rest of the shift.
 *
 * "Never regresses" (Blueprint §5.2): even a weak-outcome act still marks
 * complete once passed — this component has no way to render a completed
 * stop as anything other than complete, by design.
 *
 * Attaches to window.HAC.ShiftTimeline — see dom.js header comment.
 */

(function (HAC) {
  const { div, span } = HAC.dom;

  // Stops map to scenarioProgress values: Robert=1, Diane=2, Mark=3,
  // Sandra=4, Review=5. progress 0 (intro) shows all upcoming.
  const ACTS = [
    { id: 1, icon: '☎️', label: 'Robert' },
    { id: 2, icon: '🏢', label: 'Diane' },
    { id: 3, icon: '💬', label: 'Mark' },
    { id: 4, icon: '⚠️', label: 'Sandra' },
    { id: 5, icon: '📋', label: 'Review' },
  ];

  function renderShiftTimeline(currentAct, condensed = true) {
    const stops = ACTS.map((act, i) => {
      const isComplete = currentAct > act.id;
      const isActive = currentAct === act.id;
      const stateClass = isComplete
        ? 'shift-timeline__stop--complete'
        : isActive
          ? 'shift-timeline__stop--active'
          : '';

      const stopNode = div(
        { class: `shift-timeline__stop ${stateClass}`.trim() },
        [
          span({ class: 'shift-timeline__dot', 'aria-hidden': 'true' }),
          span({}, condensed ? '' : `${act.icon} ${act.label}`),
        ]
      );

      if (isComplete) {
        stopNode.setAttribute('aria-label', `${act.label}, completed`);
      } else if (isActive) {
        stopNode.setAttribute('aria-current', 'step');
        stopNode.setAttribute('aria-label', `${act.label}, current`);
      } else {
        stopNode.setAttribute('aria-label', `${act.label}, upcoming`);
      }

      const nodes = [stopNode];
      if (i < ACTS.length - 1) {
        nodes.push(div({ class: 'shift-timeline__connector', 'aria-hidden': 'true' }));
      }
      return nodes;
    }).flat();

    return div(
      {
        class: `shift-timeline ${condensed ? 'shift-timeline--condensed' : ''}`.trim(),
        role: 'list',
        'aria-label': 'Shift progress',
      },
      stops
    );
  }

  HAC.ShiftTimeline = { ACTS, renderShiftTimeline };
})(window.HAC);

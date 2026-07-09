/**
 * ENDINGS + END OF SHIFT SCREENS (Screens 32a-40)
 * Source: Blueprint §2 (Screen Inventory Act 5), §6.6 (Ending Routing),
 * §7 (Scoring Engine), §3.13 Gap 3 (Sarah's debrief)
 */

(function (HAC) {
  const { div, h2, p, span, button, table, thead, tbody, tr, th, td } = HAC.dom;
  const { SarahPanel } = HAC;

  // ---- The 5 endings — authored content from source deck Slides 34-38,
  // preserved exactly per Blueprint §2. Each gets a valence for the
  // background/title tint (Art Direction §7.6). ----
  const ENDINGS = {
    'screen-32a': {
      valence: 'positive',
      title: 'Customer Retained',
      body: 'Sandra hangs up satisfied. No churn risk flagged. This is the strongest realistic outcome available — you handled escalating pressure with consistent skill from start to finish.',
      footnote: 'This ending requires consistently strong choices — there\'s little room for a major misstep along the way.',
    },
    'screen-32b': {
      valence: 'positive',
      title: 'Service Recovery Success',
      body: 'Sandra hangs up satisfied — but the path here wasn\'t clean. Somewhere along the way, a misstep nearly cost this call, and you recovered it. That recovery skill is arguably more valuable than never making the misstep at all.',
      footnote: 'This ending is specifically designed to validate resilience, not just avoidance of error.',
    },
    'screen-32c': {
      valence: 'neutral',
      title: 'Customer Retained, Reduced Trust',
      body: 'Sandra won\'t cancel — but she\'s not fully reassured either. The issue got resolved on paper, but the relationship took a hit that a single good call won\'t fully repair. This is a quieter, more common outcome than it might seem.',
      footnote: 'Technically a pass — but worth examining what specifically kept this from becoming a stronger outcome.',
    },
    'screen-32d': {
      valence: 'caution',
      title: 'Escalated to Supervisor',
      body: 'Midway through the call, Escalation Risk crossed the threshold, and your supervisor stepped in. Notice that this ending can occur EVEN IF your later choices improved — once risk peaks high enough, the call is no longer fully yours to resolve.',
      footnote: 'This is not necessarily a failure of effort — it reflects how high the risk climbed at its worst point.',
    },
    'screen-32e': {
      valence: 'negative',
      title: 'Customer Lost',
      body: 'Sandra ends the call and tells you she\'s moving her business elsewhere. This is the outcome the entire course has been building toward avoiding — and it\'s reachable, deliberately, so the stakes feel real.',
      footnote: 'Reaching this ending requires compounding several weak choices — it is intentionally difficult to land here by one mistake alone.',
    },
  };

  const ENDING_SARAH_EXPRESSIONS = {
    'positive': 'encouraging',
    'neutral': 'neutral',
    'caution': 'concerned',
    'negative': 'concerned',
  };

  const ENDING_SARAH_LINES = {
    'positive': "That's what good looks like — in both senses. The full debrief is next.",
    'neutral': "You kept it together. The debrief will show you exactly where the trust gap came from.",
    'caution': "The escalation flag is on the record — but so is everything that happened after. The debrief matters.",
    'negative': "This one's hard to sit with — the customer was lost. This outcome shows how quickly trust breaks when urgency, ownership, and clarity aren't handled together. Let's look at exactly where it turned in the debrief.",
  };

  // VO ID map: positive=32a→SARAH_012, neutral/caution=32b+32c→SARAH_013,
  // caution(escalated)=32d→SARAH_014.
  // negative(32e): VO intentionally omitted — the recorded SARAH_015 line
  // used phrasing the QA flagged as sounding celebratory after a lost
  // customer ("you reached it"). Since audio can't be regenerated here,
  // the negative ending is visual-only with corrected on-screen text.
  const ENDING_SARAH_VO = {
    'positive': 'SARAH_012',
    'neutral':  'SARAH_013',
    'caution':  'SARAH_014',
    'negative': null,
  };

  // Jordan expression per ending valence
  const ENDING_JORDAN_EXPRESSIONS = {
    'positive': 'confident',
    'neutral':  'professional',
    'caution':  'concerned',
    'negative': 'thinking',
  };

  Object.entries(ENDINGS).forEach(([screenId, content]) => {
    HAC.registerScreen(screenId, () => {
      if (HAC.Audio) HAC.Audio.play('ending');
      const sarahExpression = ENDING_SARAH_EXPRESSIONS[content.valence] || 'neutral';
      const sarahLine = ENDING_SARAH_LINES[content.valence] || '';
      const sarahVoId = ENDING_SARAH_VO[content.valence] || null;
      const jordanExpression = ENDING_JORDAN_EXPRESSIONS[content.valence] || 'neutral';
      return div({ class: 'content-column' }, [
        div({ class: `ending-reveal ending-reveal--${content.valence}` }, [
          div({ class: 'ending-reveal__label' }, 'End of Shift'),
          h2({ class: 'ending-reveal__title', 'data-screen-heading': true, tabIndex: -1 }, content.title),
          p({ class: 'ending-reveal__body' }, content.body),
          div({ class: 'ending-reveal__footnote' }, content.footnote),
        ]),
        // Jordan visible alongside Sarah per QA doc §Ending 32a–32e
        HAC.CharacterArt.renderCharacterStage([
          { characterKey: 'jordan', expression: jordanExpression, label: HAC.learnerName() + ' · You', size: 'small' },
        ]),
        div({ style: 'margin-top: 16px;' }, [
          HAC.SarahPanel.renderSarahReminder(sarahLine, sarahExpression, sarahVoId),
        ]),
        button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 16px;', onClick: () => HAC.goToScreen(HAC.screenFlow.getScreenAfterEnding()) }, 'Continue to Your Shift Review'),
      ]);
    });
  });

  // ---- Screen 33: End of Shift Dashboard ----
  HAC.registerScreen('screen-33', () => {
    const state = HAC.shiftState.get();
    const perf = state.performance;
    const history = state.decisions.decisionHistory;
    const composite = Math.max(0, 100 - (perf.peakEscalationRisk * 0.6) - (state.flags.supervisorCalled ? 20 : 0));

    // Derive per-metric trajectories. Calm and CSAT have real per-decision
    // deltas we've been tracking all along; other metrics don't have
    // per-decision series, so we synthesize a sensible curve from the
    // starting value + evenly-distributed contribution up to the final.
    // This is honest: cards without a real per-decision trajectory get
    // a smooth curve, not a fake stepped one that would pretend to
    // reflect data that doesn't exist.
    function trajectoryFromDeltas(startValue, deltaKey) {
      const series = [startValue];
      let running = startValue;
      history.forEach((entry) => {
        running = Math.max(0, Math.min(100, running + (entry[deltaKey] || 0)));
        series.push(running);
      });
      return series;
    }
    function synthesizeTrajectory(startValue, finalValue, steps) {
      // Smooth ease-in-out curve from start to final across N steps.
      const series = [];
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 1 : i / steps;
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        series.push(startValue + (finalValue - startValue) * eased);
      }
      return series;
    }

    const csatTrajectory = trajectoryFromDeltas(75, 'csatDelta');
    const riskTrajectory = trajectoryFromDeltas(15, 'riskDelta');
    // Composure = inverse of Risk over time, so its trajectory mirrors risk.
    const composureTrajectory = riskTrajectory.map((r) => 100 - r);
    // Empathy/Resolve/Calm accumulate from zero across empathy/resolve-coded
    // choices; use a synthesized curve since we don't track per-step values.
    const empathyTrajectory = synthesizeTrajectory(0, perf.empathyScore, Math.max(4, history.length));
    const resolveTrajectory = synthesizeTrajectory(0, perf.resolveScore, Math.max(4, history.length));
    const calmTrajectory = synthesizeTrajectory(100, perf.calmScore, Math.max(4, history.length));
    const compositeTrajectory = synthesizeTrajectory(85, composite, Math.max(4, history.length));

    function statusChip(value) {
      if (value >= 80) return { cls: 'strong', label: 'Strong' };
      if (value >= 60) return { cls: 'solid', label: 'Solid' };
      return { cls: 'watch', label: 'Watch' };
    }

    function renderSparkline(series) {
      if (series.length < 2) return null;
      const w = 100, h = 32;
      const min = 0, max = 100;
      const step = w / (series.length - 1);
      const points = series.map((v, i) => {
        const x = i * step;
        const y = h - ((v - min) / (max - min)) * h;
        return [x, y];
      });
      const pathD = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
      const areaD = `${pathD} L${w},${h} L0,${h} Z`;
      const [ex, ey] = points[points.length - 1];

      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'dashboard-metric__sparkline');
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = `
        <path class="dashboard-metric__sparkline-area" d="${areaD}"/>
        <path d="${pathD}"/>
        <circle class="dashboard-metric__sparkline-endpoint" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="2.5"/>
      `;
      return svg;
    }

    const metrics = [
      { value: Math.round(perf.calmScore),      label: 'Calm',                  derivation: 'inverse of risk deltas', trajectory: calmTrajectory },
      { value: Math.round(perf.empathyScore),   label: 'Empathy',               derivation: 'empathy-coded choices',  trajectory: empathyTrajectory },
      { value: Math.round(perf.resolveScore),   label: 'Resolve',               derivation: 'resolve-step choices',   trajectory: resolveTrajectory },
      { value: Math.round(100 - perf.peakEscalationRisk), label: 'Composure',   derivation: 'peak risk (inverted)',   trajectory: composureTrajectory },
      { value: Math.round(perf.csat),           label: 'Customer Satisfaction', derivation: 'final CSAT',             trajectory: csatTrajectory },
      { value: Math.round(composite),           label: 'Overall Outcome',       derivation: 'composite of peak risk + supervisor', trajectory: compositeTrajectory },
    ];

    const endingLabels = {
      1: 'Customer Retained', 2: 'Service Recovery Success', 3: 'Customer Retained, Reduced Trust',
      4: 'Escalated to Supervisor', 5: 'Customer Lost',
    };

    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'End of Shift Dashboard & QA Review'),
      p({ class: 'text-muted', style: 'margin-bottom: 12px;' },
        `Reviewed by: Coach Sarah, Team Lead · Shift: Today · Calls handled: 4 · Outcome: ${endingLabels[state.progress.endingType] || '—'}`),
      // Sarah diagnostic / confident per QA doc §Screen 33
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'sarah', expression: 'confident', label: 'Coach Sarah · Review', size: 'small' },
      ]),
      div({ class: 'dashboard-grid' }, metrics.map((m, i) => {
        const chip = statusChip(m.value);
        const valueEl = div({ class: 'dashboard-metric__value text-numeric' }, '0');
        setTimeout(() => { HAC.animateCounter(valueEl, 0, m.value, 900); }, i * 80);
        const spark = renderSparkline(m.trajectory);
        return div({ class: 'dashboard-metric' }, [
          div({ class: 'dashboard-metric__value-row' }, [
            valueEl,
            span({ class: `dashboard-metric__chip dashboard-metric__chip--${chip.cls}` }, chip.label),
          ]),
          div({ class: 'dashboard-metric__label' }, m.label),
          div({ class: 'dashboard-metric__derivation' }, m.derivation),
          spark,
        ]);
      })),
      div({ class: 'dashboard-supervisor-note' }, [
        div({ class: 'dashboard-supervisor-note__label' }, "Supervisor's Note"),
        p({ style: 'font-size: 15px; line-height: 1.55; color: var(--color-text-inverse);' },
          (() => {
            const csat = Math.round(state.performance.csat);
            const risk = Math.round(state.performance.escalationRisk);
            const nm = HAC.learnerName('the agent');
            // Performance bands per Item 20.
            if (csat >= 80 && risk <= 25) {
              return `Strong shift from ${nm}. You protected trust under pressure and kept escalation risk controlled. Your best moments came when you acknowledged the customer's emotion before moving to resolution.`;
            }
            if (csat < 65 || risk > 50) {
              return `Challenging shift from ${nm}. Several customers left the interaction without feeling fully acknowledged, which pushed escalation risk higher. The priority is to slow down the first response: acknowledge impact, then resolve.`;
            }
            return `Mixed shift from ${nm}. You recovered some moments well, but escalation risk rose when the response moved to resolution before the customer felt heard. Focus next on pairing empathy with a clear next step.`;
          })()
        ),
      ]),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 34: Decision-by-Decision Replay ----
  HAC.registerScreen('screen-34', () => {
    const state = HAC.shiftState.get();
    const history = state.decisions.decisionHistory;

    const SCREEN_LABELS = {
      'screen-14': 'Scenario 1 · Robert — Opening',
      'screen-15': 'Scenario 1 · Robert — Recovery',
      'screen-20': 'Scenario 2 · Diane — Opening',
      'screen-21': 'Scenario 2 · Diane — Recovery',
      'screen-24': 'Scenario 3 · Mark — Chat',
      'screen-27': 'Scenario 4 · Sandra — Opening',
      'screen-29': 'Scenario 4 · Sandra — Mid-call',
      'screen-30': 'Scenario 4 · Sandra — Trust moment',
      'screen-31': 'Scenario 4 · Sandra — Close',
    };

    const rows = history.map((entry) =>
      tr({}, [
        td({ 'data-label': 'Decision Point' }, SCREEN_LABELS[entry.screenId] || entry.choiceLabel.split(':')[0]),
        td({ 'data-label': 'Your Choice' }, entry.outcomeSummary),
        td({ 'data-label': 'Impact' }, [
          span({ class: `replay-table__impact ${entry.csatDelta >= 0 ? 'replay-table__impact--positive' : 'replay-table__impact--negative'}` },
            `CSAT ${entry.csatDelta >= 0 ? '+' : ''}${entry.csatDelta}`),
          span({ class: `replay-table__impact ${entry.riskDelta <= 0 ? 'replay-table__impact--positive' : 'replay-table__impact--negative'}`, style: 'margin-left: 8px;' },
            `Risk ${entry.riskDelta >= 0 ? '+' : ''}${entry.riskDelta}`),
        ]),
      ])
    );

    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'Your Shift, Decision by Decision'),
      p({ class: 'text-body', style: 'margin-bottom: 12px;' },
        `${HAC.learnerName('the agent')}, here's exactly what you chose, and what it led to.`),
      // Jordan reviewing decision history per QA doc §Screen 34
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'jordan', expression: 'thinking', label: HAC.learnerName() + ' · Reviewing choices', size: 'small' },
      ]),
      table({ class: 'replay-table' }, [
        thead({}, tr({}, [
          th({}, 'Decision Point'), th({}, 'What happened'), th({}, 'Impact'),
        ])),
        tbody({}, rows),
      ]),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 35: EAR Framework Reference (persistent toolkit, not re-teach) ----
  HAC.registerScreen('screen-35', () => {
    const rows = [
      { letter: 'E', title: 'EMPATHIZE', good: "'I understand why this is frustrating.'", bad: "'You need to calm down.'" },
      { letter: 'A', title: 'APOLOGIZE', good: "'I'm sorry we put you through this.'", bad: "'That wasn't my department.'" },
      { letter: 'R', title: 'RESOLVE', good: "'I'm staying with you until we find a solution.'", bad: "'Someone will contact you.'" },
    ];
    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 12px;' }, 'Quick Reference: The EAR Framework'),
      // Sarah explaining / pointing per QA doc §Screen 35
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'sarah', expression: 'explaining', label: 'Coach Sarah', size: 'small' },
      ]),
      div({ style: 'display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px;' }, rows.map((r) =>
        div({ class: 'dialogue-card', style: 'flex: 1; min-width: 200px; display: block;' }, [
          div({ class: 'text-body-medium', style: 'margin-bottom: 8px;' }, `${r.letter} — ${r.title}`),
          p({ class: 'text-body', style: 'color: var(--color-success); margin-bottom: 4px; font-size: 13px;' }, `✔ ${r.good}`),
          p({ class: 'text-body', style: 'color: var(--color-danger); font-size: 13px;' }, `✘ ${r.bad}`),
        ])
      )),
      button({ class: 'btn btn--primary btn--full-width', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 36: Agent Toolkit Quick Reference ----
  HAC.registerScreen('screen-36', () => {
    const columns = [
      { title: 'Handling Anger', items: ['Lower your voice', 'Listen before defending', 'Acknowledge emotions', 'Avoid taking it personally'] },
      { title: 'Repairing Broken Trust', items: ['Reference previous problems', 'Own the failure directly', 'Give a concrete next step', 'Follow through immediately'] },
      { title: 'Handling Personal Attacks', items: ['Set respectful boundaries', 'Redirect toward solving', 'Avoid arguing', 'Stay professional always'] },
    ];
    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 12px;' }, '🛠️ Agent Toolkit — Quick Reference'),
      // Jordan confident / taking notes per QA doc §Screen 36
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'jordan', expression: 'confident', label: HAC.learnerName() + ' · Taking notes', size: 'small' },
      ]),
      div({ style: 'display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px;' }, columns.map((c) =>
        div({ class: 'dialogue-card', style: 'flex: 1; min-width: 180px; display: block;' }, [
          div({ class: 'text-body-medium', style: 'margin-bottom: 10px;' }, c.title),
          ...c.items.map((item) => p({ class: 'text-body', style: 'font-size: 13px; margin-bottom: 4px;' }, `• ${item}`)),
        ])
      )),
      button({ class: 'btn btn--primary btn--full-width', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 37: Shift Complete ----
  HAC.registerScreen('screen-37', () => {
    HAC.shiftState.update('progress', { scenarioProgress: 5 });
    const state = HAC.shiftState.get();
    const perf = state.performance;
    const name = HAC.learnerName('the agent');
    const finalScore = Math.round(HAC.screenFlow.computeFinalScore());

    const stats = [
      { label: 'Calls Handled', value: '4' },
      { label: 'Final CSAT', value: String(Math.round(perf.csat)) },
      { label: 'Peak Risk', value: String(Math.round(perf.peakEscalationRisk)) },
      { label: 'Overall Score', value: String(finalScore) },
    ];

    // Outcome-aware closing headline (QA Issue 8: don't congratulate a
    // poor result). Tone scales with the final score band.
    const headline = finalScore >= 80 ? `Strong shift, ${name}.`
                   : finalScore >= 55 ? `Shift complete, ${name}.`
                   : `That was a tough shift, ${name}.`;
    const lede = finalScore >= 80
      ? "Today's customer queue has been closed."
      : finalScore >= 55
      ? "Today's customer queue has been closed. Some moments went well; others are worth revisiting."
      : "Today's customer queue has been closed. Several moments didn't land the way they needed to.";
    const context = finalScore >= 55
      ? 'You handled challenging conversations, difficult emotions, and moments where trust had to be rebuilt. Your full debrief is next.'
      : 'Difficult conversations like these are exactly what the debrief is for. Let\'s look at what happened and what to do differently next time.';

    return div({ class: 'content-column' }, [
      div({ class: 'act-transition', style: 'min-height: 55vh;' }, [
        div({ class: 'act-transition__clock' }, [
          span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
          span({}, '5:00 PM · End-of-Day'),
        ]),
        h2({ class: 'act-transition__title', 'data-screen-heading': true, tabIndex: -1 }, headline),
        p({ class: 'act-transition__lede' }, lede),
        p({ class: 'act-transition__context', style: 'max-width: 520px;' }, context),
        div({ style: 'display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: var(--space-4);', 'aria-label': 'Shift summary statistics' },
          stats.map((s) => div({
            style: 'background: rgba(27,42,74,0.06); border-radius: var(--radius-card); padding: 12px 18px; text-align: center; min-width: 90px;',
          }, [
            div({ style: 'font-size: 24px; font-weight: 700; font-variant-numeric: tabular-nums;' }, s.value),
            div({ style: 'font-size: 11px; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 3px;' }, s.label),
          ]))
        ),
        div({ class: 'act-transition__cta' }, [
          button({ class: 'btn btn--primary btn--large', onClick: () => HAC.advance() }, 'See Your Debrief'),
        ]),
      ]),
    ]);
  });

  // ---- Screen 38: Coach Sarah's End of Shift Debrief ----
  // Authored per Blueprint §3.13 Gap 3 — three variants keyed to
  // BEHAVIORAL PATTERN, not ending label, since two different endings
  // can share the same underlying pattern (e.g. Endings 2 and 3 both
  // involve imperfect paths). Sarah is silent through all of Act 4, so
  // this is her first appearance since Screen 26 — deliberately.
  HAC.registerScreen('screen-38', () => {
    const state = HAC.shiftState.get();
    const name = state.learner.name || 'there';
    const finalScore = HAC.screenFlow.computeFinalScore();
    const recoveryOccurred = state.flags.recoveryArcOccurred;
    const supervisorCalled = state.flags.supervisorCalled;

    let variantText, variantVoId;
    if (supervisorCalled) {
      variantVoId = 'SARAH_017';
      variantText = "I want to be honest about the moment risk peaked during today's shift — that's the kind of moment where a supervisor stepping in isn't a failure marker against you, it's what the safety net is for. But it's worth asking yourself, without judgment: what would 30 seconds earlier have looked like?";
    } else if (recoveryOccurred) {
      variantVoId = 'SARAH_018';
      variantText = "Here's what I want you to sit with: you didn't have a mistake-free shift, and neither will most of your real ones. What you did do — recovering cleanly instead of digging in — is the actual skill. Anyone can handle a customer who's already calm.";
    } else if (finalScore >= 90) {
      variantVoId = 'SARAH_019';
      variantText = "What stood out to me is you didn't just avoid mistakes — you led with the right instinct almost every time, starting with Robert this morning. That's not luck. That's the EAR framework becoming how you actually think, not just a phrase you remembered.";
    } else {
      variantVoId = 'SARAH_020';
      variantText = "Today wasn't flawless, and it didn't need to be. What matters is whether the instincts you're building are pointed the right direction — and looking back through your decisions, they mostly are.";
    }

    // Two-part VO chain: SARAH_016 (opening) → variant. Per QA doc §9-8,
    // we chain on the .ended event, NOT a fixed timeout. The variant VO
    // fires exactly when the opening finishes. If the opening file is
    // missing, playVO returns null and we play the variant directly.
    // A per-screen guard prevents re-playing on any accidental re-render.
    if (HAC.Audio && HAC.Audio.playVO && !window._debriefVOPlayed) {
      window._debriefVOPlayed = true;
      const openingEl = HAC.Audio.playVO('SARAH_016');
      if (openingEl && openingEl.addEventListener) {
        openingEl.addEventListener('ended', () => {
          // Only play the variant if VO is still enabled and we're still on this screen
          if (HAC.Audio.isVOEnabled && HAC.Audio.isVOEnabled()
              && HAC.shiftState.get().progress.currentScreenId === 'screen-38') {
            HAC.Audio.playVO(variantVoId);
          }
        }, { once: true });
      } else {
        // Opening failed / missing — play variant directly
        HAC.Audio.playVO(variantVoId);
      }
    }

    return div({ class: 'content-column' }, [
      h2({ class: 'sr-only' }, 'Coach Sarah — End of Shift Debrief' ),
      SarahPanel.renderSarahDiagnostic(
        `${name}, I watched the whole shift come in on the dashboard, even though I stayed quiet for that last call — that's how it should be by the end. You earned that.\n\n${variantText}\n\nYour full decision history was on the last screen if you want to walk back through it. That's not a test — it's the same thing I'd do with any agent after a real shift like this one.`,
        null, null, null,
        { suppressTTS: true }  // VO handled above; do NOT let renderSarahDiagnostic trigger TTS in parallel
      ),
      button({
        class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;',
        'data-screen-heading': true, tabIndex: -1,
        onClick: () => HAC.advance(),
      }, 'Continue'),
    ]);
  });

  // ---- Screen 39: Personal Reflection ----
  HAC.registerScreen('screen-39', () => {
    const { ReflectionBox } = HAC;
    let value = HAC.shiftState.get().reflections.final;
    const perf = HAC.shiftState.get().performance;
    const csat = Math.round(perf.csat);
    const risk = Math.round(perf.escalationRisk);

    // Item 21: one question customized to final performance band.
    const band = (csat >= 80 && risk <= 25) ? 'strong' : (csat < 65 || risk > 50) ? 'weak' : 'mixed';
    const customQ = {
      strong: 'Which response helped you protect the customer\'s trust most today?',
      mixed:  'Which moment today needed stronger acknowledgment before you moved to the fix?',
      weak:   'Looking back, where did escalation risk start to climb — and what would you say differently?',
    }[band];

    const box1 = ReflectionBox.renderReflectionBox({
      prompt: '1. Which customer moment changed your CSAT or Risk the most?',
      initialValue: '',
      onSave: () => {},
    });
    const box2 = ReflectionBox.renderReflectionBox({
      prompt: '2. Where did you move to resolution too quickly, before the customer felt heard?',
      initialValue: '',
      onSave: () => {},
    });
    const box3 = ReflectionBox.renderReflectionBox({
      prompt: `3. ${customQ}`,
      initialValue: value,
      onSave: (v) => { value = v; HAC.shiftState.update('reflections', { final: v }); },
    });
    const continueBtn = button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;' }, 'Continue');
    HAC.attachGentleNudge(
      continueBtn, [box1.textareaEl, box2.textareaEl, box3.textareaEl],
      () => HAC.advance(),
      "Even a sentence on one of these helps future-you. But it's okay to skip — Continue again to move on."
    );

    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, '📝 Personal Reflection'),
      p({ class: 'text-muted', style: 'margin-bottom: 12px;' }, 'Now that the shift is over, connect your results to what you did:'),
      div({ style: 'display: flex; flex-direction: column; gap: 16px;' }, [box1, box2, box3]),
      continueBtn,
    ]);
  });

  // ---- Screen 40: Shift Summary / Exit ----
  HAC.registerScreen('screen-40', () => {
    return div({
      class: 'content-column',
      style: 'min-height: 50vh; display: flex; flex-direction: column; justify-content: center; gap: 16px;',
    }, [
      p({ class: 'text-label' }, 'SHIFT SUMMARY'),
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1 }, 'Skills Practiced Today'),
      // Sarah warm + Jordan confident per QA doc §Screen 40 — final closing
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'jordan', expression: 'confident', label: HAC.learnerName() + ' · Ready', size: 'small' },
        { characterKey: 'sarah', expression: 'warm', label: 'Coach Sarah', size: 'small' },
      ]),
      p({ class: 'text-body', style: 'max-width: 520px;' },
        'Every difficult customer conversation is an opportunity to rebuild trust. Your next shift starts with what you learned today.'),
      p({ class: 'text-muted', style: 'font-size: 13px; max-width: 520px;' },
        'What did you do well? What behaviors need improvement? How will these skills transfer to your next customer interaction?'),
      button({
        class: 'btn btn--primary btn--large',
        style: 'margin-top: 8px; align-self: flex-start;',
        onClick: () => {
          if (confirm('Exit and clear your progress? This will let you start a new shift from the beginning.')) {
            HAC.shiftState.resetAll();
            HAC.goToScreen('screen-01');
          }
        },
      }, 'EXIT SHIFT'),
    ]);
  });

})(window.HAC);

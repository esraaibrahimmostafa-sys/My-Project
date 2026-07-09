/**
 * ACT 2 SCREENS — Diane, The Public Embarrassment (Screens 20-23)
 * Source: Blueprint §2 (Screen Inventory Act 2), §6.3 (Decision Tree)
 *
 * Key mechanic distinct from Act 1: the audience-effect modifier —
 * Risk deltas run ×1.4 versus equivalent Act 1 deltas, explicit in
 * source content ("Public scenarios carry an audience-effect modifier").
 * This is applied directly in the delta tables below, not as a runtime
 * multiplier in state.js, so the exact resulting numbers stay legible
 * and auditable against Blueprint §6.3's worked values.
 */

(function (HAC) {
  const { div, h2, p, span, button } = HAC.dom;
  const { SarahPanel, DecisionGroup } = HAC;

  function dianeCard(text, expressionOverride, voId) {
    const risk = HAC.shiftState.get().performance.escalationRisk;
    const expression = expressionOverride || HAC.CharacterArt.moodToExpression(risk);
    if (voId && HAC.Audio) {
      HAC.Audio.playVO(voId);
    } else if (HAC.TTS) {
      HAC.TTS.speak(text, 'diane');
    }
    return div({}, [
      div({ style: 'margin-bottom: 12px; color: var(--color-text-muted); font-size: 13px; font-style: italic;' },
        'Public lobby · other customers are watching'),
      HAC.CharacterArt.renderCharacterScene({
        characterKey: 'diane',
        expression,
        name: 'Diane',
        text,
      }),
    ]);
  }

  function audienceCue(text) {
    return div({ class: 'audience-cue' }, [
      div({ class: 'audience-cue__dots' }, [1, 2, 3].map(() => div({ class: 'audience-cue__dot' }))),
      span({}, text),
    ]);
  }

  // ---- Screen 20: DP2 - Diane's Opening ----
  HAC.registerScreen('screen-20', () => {
    const choices = [
      { key: 'A', text: '[Raises voice to match] "Ma\'am, there are other customers waiting and you\'re disrupting the lobby — I need you to please lower your voice before we go any further with this."' },
      { key: 'B', text: '[Stays calm, steps toward her, lowers own voice] "Diane, I hear you — 45 minutes is too long, and I\'m sorry. Can I step over here with you a moment? I want to give you my full attention."' },
      { key: 'C', text: '[Calls a manager immediately] "This really looks like something for my supervisor to handle — let me go and get them to come out here and speak with you about it directly."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dp2Choice: key });

      // Audience-effect modifier: Risk deltas x1.4 vs equivalent Act 1
      // deltas (Blueprint §6.3). Values below are the already-multiplied
      // results, matching the Blueprint's worked example exactly:
      // A: base would be ~-18/+20, audience-multiplied risk -> +28.
      const deltas = { A: [-18, 28], B: [18, -14], C: [-5, 8] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD);

      if (key === 'B') HAC.shiftState.incrementEmpathyScore(20);

      HAC.shiftState.appendDecision({
        screenId: 'screen-20', choiceLabel: `DP2: ${key}`,
        outcomeSummary: key === 'A' ? 'Matched her volume — escalated publicly, recovery required'
          : key === 'B' ? 'Lowered voice, invited aside — de-escalated cleanly'
          : 'Called manager immediately — passive, ownership escalated away',
        csatDelta: csatD, riskDelta: riskD,
      });

      HAC.advance();
    }, "How do you respond — verbally and physically?");

    return div({ class: 'content-column' }, [
      audienceCue('Other customers in the lobby are watching this exchange.'),
      dianeCard('"Excuse me — EXCUSE ME — I\'ve been waiting 45 minutes for a 10-minute appointment. Does nobody care about people\'s time here?"', 'frustrated', 'DIANE_001'),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin: 16px 0 8px;' },
        'How do you respond — verbally and physically?'),
      group,
      p({ class: 'text-muted', style: 'margin-top: 12px; font-size: 12px;' },
        'Public scenarios carry an audience-effect modifier: wrong choices here move Escalation Risk faster than in private calls.'),
    ]);
  });

  // ---- Screen 21: Recovery Required (only if DP2 = A) ----
  HAC.registerScreen('screen-21', () => {
    HAC.shiftState.setCeiling('scenario2', 70);

    const choices = [
      { key: 'A', text: '[Drops voice further, takes a half-step back to de-escalate body language] "You\'re right, that came out wrong. I\'m sorry. Let\'s step over here, just the two of us — I want to fix this."' },
      { key: 'B', text: '[Stands ground] "I\'m not trying to embarrass you here, Diane. I just need you to lower your voice a little so that we can actually talk about this properly."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dp2Recovery: key });
      const deltas = { A: [16, -18], B: [-2, 6] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD, 'scenario2');
      if (key === 'A') HAC.shiftState.incrementResolveScore(50);

      HAC.shiftState.appendDecision({
        screenId: 'screen-21', choiceLabel: `Recovery: ${key}`,
        outcomeSummary: key === 'A' ? 'De-escalating body language + apology — recovered cleanly' : 'Stood ground — recovery incomplete',
        csatDelta: csatD, riskDelta: riskD,
      });
      HAC.advance();
    }, 'What do you do?');

    return div({ class: 'content-column' }, [
      audienceCue('The confrontation is now public and personal — other customers are visibly watching.'),
      dianeCard('"Don\'t you tell ME to lower MY voice! Everyone here can see how you treat customers! Is this how you talk to everyone?"', 'angry', 'DIANE_002'),
      p({ class: 'text-muted', style: 'margin: 12px 0 16px;' },
        'The confrontation is now public and personal. You have one good option left to de-escalate this cleanly.'),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' }, 'What do you do?'),
      group,
      p({ class: 'text-muted', style: 'margin-top: 12px; font-size: 12px;' },
        'Maximum CSAT achievable for the rest of this scenario: 70 (capped — the public nature of the misstep limits full recovery).'),
    ]);
  });

  // ---- Screen 22: Knowledge Check ----
  HAC.registerScreen('screen-22', () => {
    const choices = [
      { key: 'A', text: 'The customer is about to calm down on their own — no action needed.' },
      { key: 'B', text: 'The customer\'s satisfaction is dropping AND they are increasingly likely to demand a supervisor if the trend continues.' },
      { key: 'C', text: 'Escalation Risk only matters at the very end of the call.' },
    ];
    // Only 3 populated options — Blueprint §2 Screen 22 note: the source
    // slide's unfinished 4th "D" slot is not reproduced.

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      const correct = key === 'B';
      HAC.shiftState.update('flags', { knowledgeCheck1Correct: correct });
      HAC.advance();
    }, 'What does this combination most likely mean?');

    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'Quick Check'),
      p({ class: 'text-body', style: 'margin-bottom: 20px;' },
        'A customer\'s mood is showing as "Angry" on the mood meter, and Escalation Risk is climbing fast. What does this combination most likely mean?'),
      group,
    ]);
  });

  // ---- Screen 23: Act 3 Transition ----
  HAC.registerScreen('screen-23', () => {
    HAC.shiftState.update('progress', { scenarioProgress: 3 });
    if (HAC.Audio) HAC.Audio.play('transition');

    // Item 15: Diane post-scenario reflection, performance-based.
    // dp2Choice B = strong, C = partial, A = weak (recovery A also lifts a weak open to mixed).
    const d = HAC.shiftState.get().decisions;
    let dianeBand;
    if (d.dp2Choice === 'B') dianeBand = 'strong';
    else if (d.dp2Choice === 'C') dianeBand = 'mixed';
    else dianeBand = d.dp2Recovery === 'A' ? 'mixed' : 'weak';

    const dianeReflection = {
      strong: 'You lowered the public pressure by acknowledging the embarrassment first. In a lobby situation, calming the audience matters as much as solving the account issue — you did both.',
      mixed:  'You resolved the account issue, but Diane needed to feel the public embarrassment was seen before the fix. It landed as competent rather than reassuring — close, but the emotional read came second.',
      weak:   'Diane needed to feel protected in front of other customers. Moving straight to procedure made the situation feel public and unresolved, and the lobby noticed. Acknowledge the person before the process.',
    }[dianeBand];

    return div({ class: 'content-column' }, [
      // ---- Diane reflection (post-scenario) ----
      div({ style: 'margin-bottom: 28px;' }, [
        div({ class: 'act-transition__eyebrow', style: 'margin-bottom: 12px;' }, 'Scenario 2 Debrief · Diane'),
        HAC.SarahPanel.renderSarahReminder(dianeReflection, dianeBand === 'weak' ? 'concerned' : 'encouraging', null, { suppressTTS: true }),
      ]),
      // ---- Mark transition ----
      div({ class: 'act-transition' }, [
        div({ class: 'act-transition__clock' }, [
          span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
          span({}, '3:30 PM · Late Afternoon'),
        ]),
        div({ class: 'act-transition__eyebrow' }, 'Scenario 3 of 4 · Live Chat'),
        h2({ class: 'act-transition__title', 'data-screen-heading': true, tabIndex: -1 }, 'The Repeat Complainer'),
        HAC.CharacterArt.renderCharacterStage([
          { characterKey: 'mark', expression: 'concerned', label: 'Mark · Incoming Chat', size: 'small' },
        ]),
        p({ class: 'act-transition__lede' },
          "Mark's 7th contact in 30 days comes through chat. He becomes personally aggressive."),
        p({ class: 'act-transition__context' },
          "This tests a skill the course hasn't asked of you yet: setting a professional boundary."),
        div({ class: 'act-transition__cta' }, [
          button({ class: 'btn btn--primary btn--large', onClick: () => HAC.advance() }, 'OPEN CHAT'),
        ]),
      ]),
    ]);
  });

})(window.HAC);

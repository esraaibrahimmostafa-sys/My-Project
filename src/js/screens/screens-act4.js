/**
 * ACT 4 SCREENS — Sandra, The Crisis Call / Final Assessment (Screens 26-31)
 * Source: Blueprint §2 (Screen Inventory Act 4), §6.5 (Decision Tree),
 * §3.13 Gap 1 (DP-FA2 authored content)
 *
 * SCORING NOTE (fixes a gap found during QA, not originally in the
 * Blueprint text): ResolveScore's resolve-coded moments are "successful
 * recoveries, DP-FA2-B, DP-FA4-B" (Blueprint §7.2). Recovery only fires
 * if a miss happened earlier — so a flawless, no-mistake run only ever
 * has 2 legitimate resolve-scoring opportunities (DP-FA2-B, DP-FA4-B),
 * not 3. Each is worth 50 (not a flat 20 across all sources) so that
 * BOTH a flawless run (2 x 50 = 100) and a recovery-arc run (1 recovery
 * + 1 FA hit = 100) can reach a perfect ResolveScore. Without this, no
 * playthrough — however skilled — could ever reach Ending 1, since
 * FinalScore would cap around 88 even with everything else perfect.
 * Verified via direct state inspection during QA; see the module's test
 * log for the before/after FinalScore comparison.
 *
 * CRITICAL CONSTRAINT (Blueprint §5.2, §9.1): Sarah is locked-silent
 * through this entire act. Enforced here simply by omission — no screen
 * in this file ever calls HAC.SarahPanel. A future contributor adding a
 * Sarah beat to this file would be reintroducing exactly the mistake
 * Blueprint §5.2 warns against; that constraint lives in what this file
 * does NOT do, so it's worth this comment being visible to future readers.
 *
 * No recovery branches in this act (unlike Acts 1-2) — a bad choice here
 * doesn't get a repair sub-screen, it just carries forward into the next
 * decision, exactly like real unscaffolded performance. This is the
 * synthesis assessment; scaffolding was Acts 1-3's job.
 */

(function (HAC) {
  const { div, h2, p, span, button } = HAC.dom;
  const { CRMWindow, DecisionGroup } = HAC;

  function sandraCard(text, meta, expressionOverride, voId) {
    // Sandra's character is deliberately "professionally urgent throughout,
    // never loses composure" (Blueprint §10.2) — cap her expression at
    // 'frustrated', never let the risk-driven mapping push her to 'angry'
    // the way Robert/Diane can. This preserves the distinct character
    // texture the Blueprint calls out, rather than letting one shared
    // mood-mapping function flatten all four customers into the same face.
    const risk = HAC.shiftState.get().performance.escalationRisk;
    const rawExpression = expressionOverride || HAC.CharacterArt.moodToExpression(risk);
    const expression = rawExpression === 'angry' ? 'frustrated' : rawExpression;
    if (voId && HAC.Audio) {
      HAC.Audio.playVO(voId);
    } else if (HAC.TTS) {
      HAC.TTS.speak(text, 'sandra');
    }
    return div({}, [
      div({ style: 'margin-bottom: 12px;' }, [HAC.PhoneCall.renderActiveCallBadge('Live call — Sandra Martinez')]),
      HAC.CharacterArt.renderCharacterScene({
        characterKey: 'sandra',
        expression,
        name: meta || 'Sandra Martinez · Restaurant Owner · Business Account',
        text,
      }),
    ]);
  }

  // ---- Screen 26: Act 4 Transition ----
  HAC.registerScreen('screen-26', () => {
    HAC.shiftState.update('progress', { scenarioProgress: 4 });
    if (HAC.Audio) HAC.Audio.play('transition');
    const container = div({ class: 'content-column' });
    const introSlot = div({}, [
      div({ class: 'act-transition' }, [
        div({ class: 'act-transition__clock' }, [
          span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
          span({}, '4:20 PM · Final Customer Situation'),
        ]),
        div({ class: 'act-transition__eyebrow' }, 'Scenario 4 of 4 · Crisis Call'),
        h2({ class: 'act-transition__title', 'data-screen-heading': true, tabIndex: -1 }, 'One call left.'),
        // Jordan focused + Sandra urgent preview per QA doc §Screen 26
        HAC.CharacterArt.renderCharacterStage([
          { characterKey: 'jordan', expression: 'focused', label: HAC.learnerName() + ' · Final call', size: 'small' },
          { characterKey: 'sandra', expression: 'urgent', label: 'Sandra · Incoming', size: 'small' },
        ]),
        p({ class: 'act-transition__lede' },
          'This one draws on everything — empathy, recovery, boundary-setting, and CRM research under time pressure.'),
        p({ class: 'act-transition__context' },
          'No hints. Five different outcomes are possible depending on how you handle it.'),
        div({ class: 'act-transition__cta' }, [
          button({
            class: 'btn btn--primary btn--large',
            onClick: () => {
              introSlot.innerHTML = '';
              introSlot.appendChild(
                HAC.PhoneCall.renderIncomingCall({
                  callerName: 'Sandra Martinez',
                  callerMeta: 'The Saffron Table · Business Account #44102',
                  ringDurationMs: 1600,
                  onAnswered: () => HAC.advance(),
                })
              );
            },
          }, 'TAKE THE CALL'),
        ]),
      ]),
    ]);
    container.appendChild(introSlot);
    return container;
  });

  // ---- Screen 27: DP-FA1 - Opening (with optional CRM pull-up) ----
  HAC.registerScreen('screen-27', () => {
    const container = div({ class: 'content-column' });

    function renderMain() {
      container.innerHTML = '';

      const pulled = HAC.shiftState.get().crm.act4.pulled;

      const choices = [
        { key: 'A', text: '"I understand this is stressful for you. Let me get our technical team on the line for this — they\'re the specialists and they\'ll walk you through exactly what to do next."' },
        { key: 'B', text: '"Sandra, I hear you — every minute matters, and I\'m treating this as urgent right now. I\'m pulling up your account as we speak and staying on this call personally. Can you confirm the error message on screen?"' },
        { key: 'C', text: '"I\'m really sorry to hear that this is happening. Let me log a priority ticket for you right away — our technical team will reach out directly within the next 2 business hours."' },
      ];

      const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
        HAC.shiftState.update('decisions', { dpFA1Choice: key });
        const deltas = { A: [-10, 12], B: [15, -8], C: [-2, 5] };
        const [csatD, riskD] = deltas[key];
        HAC.shiftState.applyScoreDelta(csatD, riskD);
        if (key === 'B') HAC.shiftState.incrementEmpathyScore(20);

        HAC.shiftState.appendDecision({
          screenId: 'screen-27', choiceLabel: `DP-FA1: ${key}`,
          outcomeSummary: key === 'A' ? 'Deflected to technical team' : key === 'B' ? 'Stayed personally engaged, requested detail' : 'Sympathy without action',
          csatDelta: csatD, riskDelta: riskD,
        });
        HAC.advance();
      }, 'How do you open?');

      container.appendChild(sandraCard(
        '"I need you to understand something. I have 30 tables of customers right now who cannot pay their bills. I need a timeline and I need a solution. Not sympathy. A solution."',
        null, 'urgent', 'SANDRA_001'
      ));
      container.appendChild(
        button({
          class: 'btn btn--secondary', style: 'margin: 12px 0;',
          onClick: () => renderCRMOverlay(),
        }, `🗂️ Pull Up Account${pulled ? ' (reviewed)' : ''}`)
      );
      container.appendChild(
        p({ class: 'text-muted', style: 'font-size: 12px; margin-bottom: 16px;' },
          'Tip: pulling up the account before responding may change what you\'re able to say.')
      );
      container.appendChild(h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' }, 'How do you open?'));
      container.appendChild(group);
    }

    function renderCRMOverlay() {
      container.innerHTML = '';
      container.appendChild(
        div({ class: 'crm-overlay-note' }, [
          span({ 'aria-hidden': 'true' }, '📞'),
          span({}, 'This layer opens over the call — the call is still live underneath.'),
        ])
      );

      const crm = CRMWindow.renderCRMWindow({
        mode: 'overlay',
        customerName: 'Sandra Martinez · Business Account #44102 · The Saffron Table (Restaurant)',
        accountLabel: 'Payment System Outage History',
        tabs: [{
          id: 'outages', label: 'Outage History',
          render: () => div({}, [
            CRMWindow.renderCRMRow('4 months ago', 'Outage #1 — configuration error — resolved in 6 hours — no follow-up review scheduled'),
            CRMWindow.renderCRMRow('2 months ago', 'Outage #2 — same root cause — resolved in 4 hours — Sandra requested escalation review (not completed)'),
            CRMWindow.renderCRMRow('Today', 'Outage #3 — same configuration error pattern — in progress — THIS is the third occurrence', true),
          ]),
        }],
        viewedTabIds: new Set(),
        onTabView: () => {
          HAC.shiftState.updateNested('crm', 'act4', { pulled: true, thirdOccurrenceKnown: true });
        },
        insight: {
          afterTabId: 'outages',
          text: 'Key insight: this is the THIRD occurrence of the same root cause, and a prior escalation review was never completed — a stronger, more specific response is now possible.',
        },
        continueLabel: 'RETURN TO CALL',
        onContinue: () => renderMain(),
      });

      container.appendChild(crm);
    }

    renderMain();
    return container;
  });

  // ---- Screen 28 is the CRM overlay itself, folded into Screen 27's
  // interactive component above (matches how Screens 10-11's CRM tabs
  // were folded together in Act 1) — register as pass-through so the
  // screen-flow graph edge still resolves if ever navigated to directly.
  HAC.registerScreen('screen-28', () => {
    HAC.goToScreen('screen-27');
    return div({});
  });

  // ---- Screen 29: DP-FA2 - Mid-Diagnosis (authored, Blueprint §3.13 Gap 1) ----
  HAC.registerScreen('screen-29', () => {
    const pulled = HAC.shiftState.get().crm.act4.pulled;

    const choices = [
      { key: 'A', text: '"I don\'t have an exact timeline yet — these things vary."' },
      {
        key: 'B',
        text: pulled
          ? '"I\'m still with you, Sandra. This matches the same configuration issue from your last two outages — give me 90 seconds to confirm, and I\'ll tell you exactly what\'s happening, not just \'it\'s being looked at.\'"'
          : '"I\'m still with you, Sandra. I can see this matches a configuration issue we\'ve had before — give me 90 seconds to confirm, and I\'ll tell you exactly what\'s happening, not just \'it\'s being looked at.\'"',
      },
      { key: 'C', text: '"I\'ll transfer you to technical support, they can give you a timeline."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dpFA2Choice: key });
      const deltas = { A: [-8, 10], B: [12, -6], C: [-6, 8] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD);
      if (key === 'B') HAC.shiftState.incrementResolveScore(50);

      HAC.shiftState.appendDecision({
        screenId: 'screen-29', choiceLabel: `DP-FA2: ${key}`,
        outcomeSummary: key === 'A' ? 'Honest but unhelpful' : key === 'B' ? 'Bought time honestly, signaled competence' : 'Transferred — deflection',
        csatDelta: csatD, riskDelta: riskD,
      });
      HAC.advance();
    }, 'How do you respond?');

    return div({ class: 'content-column' }, [
      div({ class: 'act-transition__clock', style: 'margin-bottom: 12px;' }, [
        span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
        span({}, '4:30 PM · Final Customer Situation'),
      ]),
      (() => {
        // Sandra's mid-diagnosis tone reflects how the opening (screen 27) landed.
        const fa1 = HAC.shiftState.get().decisions.dpFA1Choice;
        if (fa1 === 'B') {
          // Opening landed well — she's tense but engaging with the agent.
          return sandraCard('"Okay — you sound like you\'re actually paying attention, so I\'ll stay with you. But I\'ve got a line of customers watching me stare at a broken card reader. Is this a five-minute fix or a five-hour fix?"', null, 'concerned', 'SANDRA_002');
        }
        if (fa1 === 'C') {
          // Partial opening — she's more impatient.
          return sandraCard('"Are you even still there? A ticket doesn\'t help me right now. I\'ve got a line of customers watching me stare at a broken card reader. Is this a five-minute fix or a five-hour fix?"', null, 'frustrated', 'SANDRA_002');
        }
        // Weak opening — she's escalating.
        return sandraCard('"This is exactly what I mean — nobody\'s giving me anything real. I\'ve got a line of customers watching me stare at a broken card reader. Is this a five-minute fix or a five-hour fix, or do I need someone else?"', null, 'frustrated', 'SANDRA_002');
      })(),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin: 16px 0 8px;' }, 'How do you respond?'),
      group,
    ]);
  });

  // ---- Screen 30: DP-FA3 - "Doesn't Care About Small Business" ----
  HAC.registerScreen('screen-30', () => {
    const pulled = HAC.shiftState.get().crm.act4.pulled;

    const choices = [
      { key: 'A', text: '"That\'s not true — we value all of our customers equally."' },
      {
        key: 'B',
        text: pulled
          ? '"Sandra, you\'re right to be frustrated — this is the third time this exact configuration error has happened, and the escalation review you requested after the second outage was never completed. That\'s a real failure on our end. I\'m personally making sure it gets done this time."'
          : '"Sandra, three outages in four months is not acceptable. I\'m sorry. I want to personally make sure your account is reviewed by our retention team."',
      },
      { key: 'C', text: '"I understand your frustration. I\'ve flagged your account for a follow-up."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dpFA3Choice: key });
      // CRM-aware variant scores higher (+25/-15) than the generic-but-
      // correct variant (+20/-10) — exact deltas per Blueprint §6.5,
      // matching the source deck's own stated +20/+25 spread.
      const deltas = pulled
        ? { A: [-15, 15], B: [25, -15], C: [5, -2] }
        : { A: [-15, 15], B: [20, -10], C: [5, -2] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD);
      if (key === 'B') HAC.shiftState.incrementEmpathyScore(20);

      HAC.shiftState.appendDecision({
        screenId: 'screen-30', choiceLabel: `DP-FA3: ${key}`,
        outcomeSummary: key === 'A' ? 'Denied the pattern — compounded frustration' : key === 'B' ? (pulled ? 'Named the specific pattern — CRM-aware, strongest response' : 'Acknowledged the pattern generically — correct but less specific') : 'Generic acknowledgment',
        csatDelta: csatD, riskDelta: riskD,
      });
      HAC.advance();
    }, 'How do you respond?');

    return div({ class: 'content-column' }, [
      sandraCard('"This is the third outage in four months. I\'m starting to think your company simply doesn\'t care about small business customers. We\'re not worth the effort, are we?"', null, 'frustrated', 'SANDRA_003'),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin: 16px 0 8px;' }, 'How do you respond?'),
      group,
    ]);
  });

  // ---- Screen 31: DP-FA4 - Closing the Call (FINAL scoring input) ----
  HAC.registerScreen('screen-31', () => {
    const decisions = HAC.shiftState.get().decisions;
    // Cumulative Sandra performance from screens 27/29/30 (B is correct on each).
    const sandraCorrect = ['dpFA1Choice', 'dpFA2Choice', 'dpFA3Choice']
      .filter((k) => decisions[k] === 'B').length;
    // strong = 3/3 correct, mixed = 1-2 correct, weak = 0 correct
    const sandraPath = sandraCorrect >= 3 ? 'strong' : sandraCorrect >= 1 ? 'mixed' : 'weak';

    // Sandra's pre-close line + audio depend on the path she's been led down.
    // Positive audio (SANDRA_004) is only used on the strong path per Item 18 —
    // never forced over a negative text outcome.
    let sandraLine, sandraExpression, sandraVo;
    if (sandraPath === 'strong') {
      sandraLine = '"Okay, it\'s back up. Thank you — that\'s the first clear plan I\'ve heard all evening. I appreciate you staying on it with me." — tone notably calmer than the call\'s opening';
      sandraExpression = 'relieved';
      sandraVo = 'SANDRA_004';
    } else if (sandraPath === 'mixed') {
      sandraLine = '"Alright, it looks like it\'s working again. I\'ll take it — though I\'d be lying if I said I felt fully reassured this won\'t happen again." — still tense, not fully settled';
      sandraExpression = 'concerned';
      sandraVo = null; // no positive audio on a non-strong path
    } else {
      sandraLine = '"It\'s working for now, but honestly? I don\'t have much confidence in that lasting. I may need to speak with someone above you about what this has cost my business." — clearly dissatisfied';
      sandraExpression = 'frustrated';
      sandraVo = null;
    }

    const choices = [
      { key: 'A', text: '"Great, glad we could get that sorted out for you tonight. Have a good evening, and don\'t hesitate to call back if anything else comes up."' },
      { key: 'B', text: '"I\'m glad it\'s back up. I\'ll send a written summary of what happened. I meant what I said — I\'m personally escalating your account to retention this week, and you\'ll hear from them by Thursday."' },
      { key: 'C', text: '"You\'re welcome! I\'ve created case number 48877 for you — just reference that number any time you need to follow up on this issue with our team again."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dpFA4Choice: key });
      const deltas = { A: [-5, 5], B: [20, -12], C: [5, 0] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD);
      if (key === 'B') HAC.shiftState.incrementResolveScore(50);

      HAC.shiftState.appendDecision({
        screenId: 'screen-31', choiceLabel: `DP-FA4: ${key}`,
        outcomeSummary: key === 'A' ? 'Pleasant but empty close' : key === 'B' ? 'Specific written follow-up + named timeline + ownership' : 'Transactional close',
        csatDelta: csatD, riskDelta: riskD,
      });
      HAC.advance();
    }, 'How do you close the call?');

    return div({ class: 'content-column' }, [
      div({ class: 'act-transition__clock', style: 'margin-bottom: 12px;' }, [
        span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
        span({}, '4:40 PM · Final Customer Situation'),
      ]),
      sandraCard(sandraLine, null, sandraExpression, sandraVo),
      p({ class: 'text-muted', style: 'font-size: 12px; margin: 12px 0;' }, 'This is the final input into the ending calculation — your overall path is determined now.'),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' }, 'How do you close the call?'),
      group,
    ]);
  });

})(window.HAC);

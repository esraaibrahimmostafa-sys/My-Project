/**
 * ACT 1 SCREENS — Robert, The Billing Call (Screens 10-20)
 * Source: Blueprint §2 (Screen Inventory Act 1), §6.2 (Decision Tree),
 * §3.13 Gap 2 (escalation artifact)
 */

(function (HAC) {
  const { div, h2, p, span, button } = HAC.dom;
  const { SarahPanel, CRMWindow, DecisionGroup, Artifact, ReflectionBox } = HAC;

  // Robert's expression now tracks live EscalationRisk (Blueprint §5.2's
  // 3-state mood system), rendered via the illustrated avatar rather
  // than a flat marker — this is the actual point of the upgrade: his
  // face reflects the call's real state, not a decorative animation.
  // voId is passed explicitly per screen so the correct VO file plays.
  function robertCard(text, expressionOverride, voId) {
    const risk = HAC.shiftState.get().performance.escalationRisk;
    const expression = expressionOverride || HAC.CharacterArt.moodToExpression(risk);
    if (voId && HAC.Audio) {
      HAC.Audio.playVO(voId);
    } else if (HAC.TTS) {
      HAC.TTS.speak(text, 'robert');
    }
    return div({}, [
      div({ style: 'margin-bottom: 12px;' }, [HAC.PhoneCall.renderActiveCallBadge('Live call — Robert Klein')]),
      HAC.CharacterArt.renderCharacterScene({
        characterKey: 'robert',
        expression,
        name: 'Robert Klein',
        text,
      }),
    ]);
  }

  // ---- Screen 10: CRM - Account History tab (entry point) ----
  HAC.registerScreen('screen-10', () => {
    const viewedTabIds = new Set();

    const tabs = [
      {
        id: 'history', label: 'Account History',
        render: () => div({}, [
          CRMWindow.renderCRMRow('This month', 'Billed $214.00 — duplicate charge, 3rd consecutive month'),
          CRMWindow.renderCRMRow('Last month', 'Billed $214.00 — duplicate charge, refunded after escalation'),
          CRMWindow.renderCRMRow('2 months ago', 'Billed $214.00 — duplicate charge, agent noted "resolved" (recurred)'),
          CRMWindow.renderCRMRow('8 years', 'Account tenure — no late payments, no prior disputes before this issue', true),
        ]),
      },
      {
        id: 'complaints', label: 'Previous Complaints',
        render: () => div({}, [
          CRMWindow.renderCRMRow('30 days ago', '"Charged twice again — this is the 2nd time. Please escalate."'),
          CRMWindow.renderCRMRow('30 days ago', '"Was told this was fixed last month. It is NOT fixed." — internal flag'),
          CRMWindow.renderCRMRow('28 days ago', '"Requesting supervisor callback — none received yet."'),
        ]),
      },
      {
        id: 'notes', label: 'Internal Notes',
        render: () => div({}, [
          CRMWindow.renderCRMRow('Last month', 'Agent: "Applied refund, flagged billing team to fix recurring duplicate charge."'),
          CRMWindow.renderCRMRow('3 weeks ago', 'Billing team: "Root cause not yet resolved — known system issue, fix pending."'),
          CRMWindow.renderCRMRow('System flag', 'Customer has NOT been informed that fix is still pending. Expect frustration.', true),
        ]),
      },
    ];

    const crm = CRMWindow.renderCRMWindow({
      mode: 'inline',
      customerName: 'Robert Klein · Account #88291 · Customer since 2018 (8 years)',
      accountLabel: 'Pull Up the Account Before You Pick Up',
      tabs,
      viewedTabIds,
      wayfindingText: (remaining) => `Most agents find the full picture takes reviewing all three tabs. ${remaining} more to check.`,
      onTabView: (tabId) => {
        const flagMap = { history: 'accountHistoryViewed', complaints: 'complaintsViewed', notes: 'notesViewed' };
        const patch = { [flagMap[tabId]]: true };
        HAC.shiftState.updateNested('crm', 'act1', patch);
        const act1 = HAC.shiftState.get().crm.act1;
        if (act1.accountHistoryViewed && act1.complaintsViewed && act1.notesViewed) {
          HAC.shiftState.updateNested('crm', 'act1', { fullyReviewed: true });
        }
      },
      insight: {
        afterTabId: 'notes',
        text: 'Key insight unlocked: the fix was never actually completed — Robert was told it was. This explains the recurrence.',
      },
      continueLabel: 'Continue to Call',
      onContinue: () => HAC.advance(),
    });

    return div({ class: 'content-column' }, [
      div({ class: 'act-transition__clock', style: 'margin-bottom: 12px;' }, [
        span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
        span({}, '8:15 AM · Morning Shift'),
      ]),
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'Robert Klein is connecting.'),
      p({ class: 'text-muted', style: 'margin-bottom: 12px;' }, 'Review his account record before you speak — or continue without reviewing.'),
      crm,
    ]);
  });

  // Screen 11 folded into Screen 10's tabbed CRM window (Blueprint §2 —
  // both source Slides 12-13 map to one interactive CRM component, since
  // splitting the same window across two screen IDs would just mean
  // showing tab 1 on one screen and tabs 2-3 on the next for no reason).
  // screen-flow.js's LINEAR_FLOW routes screen-10 -> screen-11 -> screen-12;
  // register screen-11 as a pass-through so that graph edge still resolves.
  HAC.registerScreen('screen-11', () => {
    HAC.advance();
    return div({}); // never visually shown — advances immediately
  });

  // ---- Screen 12: Reset Choice ----
  HAC.registerScreen('screen-12', () => {
    const options = [
      { key: 'coffee', label: '☕ Grab Coffee', icon: '☕',
        copy: 'You take a quick pause and reset your attention before the call.', anim: 'reset-steam' },
      { key: 'walk', label: '🚶 Quick Walk', icon: '🚶',
        copy: 'You step away for a moment and return with a clearer head.', anim: 'reset-walk' },
      { key: 'breathing', label: '🧘 Breathing Exercise', icon: '🫧',
        copy: 'You take one slow breath and prepare to listen before solving.', anim: 'reset-breathe' },
    ];

    const root = div({ class: 'content-column' });

    const renderChooser = () => {
      root.innerHTML = '';
      root.appendChild(
        p({ class: 'text-body', style: 'font-style: italic; margin-bottom: 24px;', 'data-screen-heading': true, tabIndex: -1 },
          'Before you answer the first customer, take a moment to prepare your focus and review what you know.')
      );
      root.appendChild(p({ class: 'text-label', style: 'margin-bottom: 12px;' }, 'CHOOSE YOUR RESET'));
      root.appendChild(
        div({ style: 'display: flex; gap: 12px; flex-wrap: wrap;' }, options.map((opt) =>
          button({
            class: 'btn btn--secondary',
            style: 'flex: 1; min-width: 140px; padding: 16px;',
            onClick: () => {
              HAC.shiftState.update('learner', { resetChoice: opt.key });
              renderReset(opt);
            },
          }, opt.label)
        ))
      );
    };

    const renderReset = (opt) => {
      root.innerHTML = '';
      root.appendChild(
        div({ class: 'reset-microinteraction', style: 'text-align: center; padding: 40px 20px;' }, [
          div({ class: `reset-anim ${opt.anim}`, 'aria-hidden': 'true' }, [
            span({ class: 'reset-anim__icon' }, opt.icon),
          ]),
          p({ class: 'text-body', style: 'margin-top: 24px; max-width: 420px; margin-left: auto; margin-right: auto;' }, opt.copy),
        ])
      );
      const cont = button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 24px;', onClick: () => HAC.advance() }, 'Continue');
      root.appendChild(cont);
      // Auto-advance option is available, but we give a Continue button so
      // the learner controls the pace. Focus it for accessibility.
      setTimeout(() => { try { cont.focus(); } catch (e) {} }, 400);
    };

    renderChooser();
    return root;
  });

  // ---- Screen 13: Call Connecting / Confidence Self-Rating ----
  HAC.registerScreen('screen-13', () => {
    const labels = ['Not at all', 'Slightly', 'Somewhat', 'Confident', 'Very confident'];

    // Item 9: tailored metacognitive response by confidence band.
    // Does NOT affect CSAT/Risk — preparation reflection only.
    const tailored = (rating) => {
      if (rating <= 2) return 'Low confidence is okay. Use what you know: listen first, acknowledge the history, then move to resolution.';
      if (rating === 3) return 'Some uncertainty is normal. Let the customer\'s history guide your first words.';
      return 'Confidence helps, but stay curious. A confident answer still needs empathy and evidence.';
    };

    const questionSlot = div({ style: 'margin-top: 8px;' });

    const call = HAC.PhoneCall.renderIncomingCall({
      callerName: 'Robert Klein',
      callerMeta: 'Account #88291 — Furious (per CRM history)',
      ringDurationMs: 1600,
      onAnswered: () => {
        questionSlot.appendChild(
          p({ class: 'text-body-medium', style: 'margin-bottom: 16px;' },
            "Before you answer — how confident are you that you'll handle this well?")
        );
        const buttonsRow = div({ style: 'display: flex; gap: 8px; flex-wrap: wrap;' }, labels.map((label, i) =>
          button({
            class: 'btn btn--secondary',
            style: 'flex: 1; min-width: 90px;',
            onClick: () => {
              const rating = i + 1;
              HAC.shiftState.update('learner', { precallConfidence: rating });
              // Replace the buttons with a tailored reflection + continue.
              buttonsRow.remove();
              questionSlot.appendChild(
                HAC.SarahPanel.renderSarahReminder(tailored(rating), 'encouraging', null, { suppressTTS: true })
              );
              questionSlot.appendChild(
                button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 16px;', onClick: () => HAC.advance() }, 'Answer the call')
              );
            },
          }, [span({ style: 'display:block; font-weight:700;' }, String(i + 1)), span({ style: 'display:block; font-size:11px;' }, label)])
        ));
        questionSlot.appendChild(buttonsRow);
      },
    });

    return div({ class: 'content-column' }, [
      h2({ class: 'sr-only', 'data-screen-heading': true, tabIndex: -1 }, 'Incoming call from Robert Klein'),
      call,
      questionSlot,
    ]);
  });

  // ---- Screen 14: DP1 - Robert's Opening ----
  HAC.registerScreen('screen-14', () => {
    const crmAware = HAC.shiftState.get().crm.act1.fullyReviewed;

    const choices = [
      { key: 'A', text: '"Sir, I understand you\'re upset, but I\'m going to need you to calm down and speak to me respectfully so I can actually help you get this sorted out today. Shouting won\'t make this move any faster."' },
      {
        key: 'B',
        text: crmAware
          ? '"Robert, I can see this is the third month in a row — and an agent already told you it was fixed. That\'s on us, and I\'m sorry. I\'m staying on this call until it\'s resolved this time."'
          : '"Robert, I hear you, and I\'m sorry this has kept happening. I\'m staying on this call until it\'s actually resolved."',
      },
      { key: 'C', text: '"Okay, I can see there\'s a charge on the account here — let me pull this up and look into exactly what happened on our end before we go any further with anything else."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dp1Choice: key });

      const deltas = { A: [-20, 25], B: [15, -10], C: [3, 5] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD);

      if (key === 'B') HAC.shiftState.incrementEmpathyScore(20);

      HAC.shiftState.appendDecision({
        screenId: 'screen-14', choiceLabel: `DP1: ${key}`,
        outcomeSummary: key === 'A' ? 'Robert escalated; recovery required' : key === 'B' ? 'Validated his history — de-escalated' : 'Generic acknowledgment — partial de-escalation',
        csatDelta: csatD, riskDelta: riskD,
      });

      HAC.advance();
    }, "How do you respond?");

    return div({ class: 'content-column' }, [
      robertCard('"I cannot BELIEVE this. AGAIN. Three months in a row I\'ve been charged for something I never signed up for. I want this fixed NOW or I\'m cancelling everything."', null, 'ROBERT_001'),
      // Sarah reminder is VISUAL-ONLY on Screen 14 per QA doc §Audio: customer
      // dialogue has priority; coaching audio must never interrupt customer VO.
      // Passing null voId + suppressTTS keeps her portrait+text visible with
      // no audio playback that would cut off ROBERT_001.
      SarahPanel.renderSarahReminder('Remember the EAR framework: Empathize, Apologize, Resolve.', 'explaining', null, { suppressTTS: true }),
      div({ style: 'margin: 16px 0 8px;' }, [
        h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1 }, 'How do you respond?'),
      ]),
      group,
    ]);
  });

  // ---- Screen 15: Recovery Required (only if DP1 = A) ----
  HAC.registerScreen('screen-15', () => {
    HAC.shiftState.setCeiling('scenario1', 75);

    const choices = [
      { key: 'A', text: '"You\'re right — that wasn\'t fair of me to say, and I apologize. This is the third time this has happened and that\'s genuinely unacceptable. Let me fix this properly, right now."' },
      { key: 'B', text: '"I just meant that I want to help you here — let\'s not get stuck on that and instead move past it so we can look at your account and figure out what\'s going on."' },
    ];

    const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
      HAC.shiftState.update('decisions', { dp1Recovery: key });
      const deltas = { A: [15, -15], B: [-2, 10] };
      const [csatD, riskD] = deltas[key];
      HAC.shiftState.applyScoreDelta(csatD, riskD, 'scenario1');
      if (key === 'A') HAC.shiftState.incrementResolveScore(50);

      HAC.shiftState.appendDecision({
        screenId: 'screen-15', choiceLabel: `Recovery: ${key}`,
        outcomeSummary: key === 'A' ? 'Direct ownership + apology — trust partially repaired' : 'Deflected — recovery failed',
        csatDelta: csatD, riskDelta: riskD,
      });
      HAC.advance();
    }, 'How do you recover?');

    return div({ class: 'content-column' }, [
      div({ style: 'padding: 10px 14px; background: rgba(194,68,68,0.08); border-radius: 8px; margin-bottom: 16px; font-size: 13px; color: var(--color-danger);' },
        '⚠️ Robert is now angrier than when the call started. There\'s no reset button — you\'ll need to recover this.'),
      robertCard('"Calm DOWN? You want ME to calm down? I have been calm for three months while you people keep screwing this up! Do NOT tell me how to feel!"', 'angry', 'ROBERT_002'),
      h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin: 16px 0 8px;' }, 'How do you recover?'),
      group,
      p({ class: 'text-muted', style: 'margin-top: 12px; font-size: 12px;' }, 'Maximum CSAT achievable for the rest of this call: 75 (capped — the earlier misstep still cost something).'),
    ]);
  });

  // ---- Screen 16: Coach Sarah Diagnostic ----
  HAC.registerScreen('screen-16', () => {
    const state = HAC.shiftState.get();
    const { dp1Choice, dp1Recovery } = state.decisions;
    const confidence = state.learner.precallConfidence;
    const perf = state.performance;

    let text, before, after, voId;
    if (dp1Choice === 'A') {
      before = 55; after = perf.csat;
      const wasConfident = confidence >= 4;
      const openingLine = wasConfident
        ? `You told us you were very confident going into that call — but the first response you chose actually raised tension instead of lowering it. That's worth sitting with: confidence and correctness aren't always the same thing.`
        : `You told us going in that you weren't sure how this would go — and that instinct was worth listening to. The opening line raised tension instead of lowering it.`;
      if (dp1Recovery === 'A' && wasConfident) {
        voId = 'SARAH_008';  // Miss + confident + good recovery
        text = `${openingLine} The good news? Your recovery was excellent. You named exactly what went wrong and owned it directly. That's the harder skill, and you just demonstrated it.`;
      } else if (dp1Recovery === 'A' && !wasConfident) {
        voId = 'SARAH_009';  // Miss + not confident + good recovery
        text = `${openingLine} The good news? Your recovery was excellent. You named exactly what went wrong and owned it directly. That's the harder skill, and you just demonstrated it.`;
      } else if (wasConfident) {
        voId = 'SARAH_010';  // Miss + confident + poor recovery
        text = `${openingLine} The recovery attempt didn't fully own what went wrong either. This one will follow us a little — but every call is a chance to reset that instinct for the next one.`;
      } else {
        voId = 'SARAH_011';  // Miss + not confident + poor recovery
        text = `${openingLine} The recovery attempt didn't fully own what went wrong either. This one will follow us a little — but every call is a chance to reset that instinct for the next one.`;
      }
    } else if (dp1Choice === 'B') {
      before = 75; after = perf.csat;
      voId = 'SARAH_006';  // Strong choice
      text = `That's exactly the EAR framework in motion — you empathized with specifics, apologized directly, and gave him a concrete resolve. Robert felt heard, not managed. This is what it looks like when it works.`;
    } else {
      before = 75; after = perf.csat;
      voId = 'SARAH_007';  // Safe but incomplete choice
      text = `That response was safe, but it didn't actually acknowledge what Robert's been through. "Let me look into it" is a resolve step without the empathize or apologize that would have made it land. Worth noticing for next time.`;
    }

    return div({ class: 'content-column' }, [
      h2({ class: 'sr-only' }, 'Coach Sarah diagnostic'),
      SarahPanel.renderSarahDiagnostic(text, { label: 'CSAT', before: Math.round(before), after: Math.round(after) }, null, voId),
      button({
        class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;',
        'data-screen-heading': true, tabIndex: -1,
        onClick: () => HAC.advance(),
      }, 'CONTINUE'),
    ]);
  });

  // ---- Screen 17: After the Call — Outcome Artifact ----
  HAC.registerScreen('screen-17', () => {
    const state = HAC.shiftState.get();
    const { dp1Choice, dp1Recovery } = state.decisions;
    const risk = state.performance.escalationRisk;

    // Classify Robert performance from the actual choices (Item 13).
    //  strong  = chose B (correct EAR opening)
    //  mixed   = chose C (safe/incomplete) OR chose A then recovered well (recovery A)
    //  weak    = chose A and did not recover well
    let robertBand;
    if (dp1Choice === 'B') {
      robertBand = 'strong';
    } else if (dp1Choice === 'C') {
      robertBand = 'mixed';
    } else { // dp1Choice === 'A'
      robertBand = dp1Recovery === 'A' ? 'mixed' : 'weak';
    }

    let artifact;
    if (robertBand === 'strong') {
      artifact = Artifact.renderArtifactCard({
        variant: 'positive',
        headerFrom: 'Robert Klein',
        headerSubject: 'Re: my billing issue (finally fixed)',
        quote: `I want to say — the agent today (${HAC.learnerName('the one I spoke with')}) actually listened. Acknowledged that I'd been told this was fixed before and it wasn't. That mattered more than I expected. Still annoyed it took three months, but I'm not cancelling.`,
        rating: 'Rating: 5/5 stars',
        logTag: 'Logged to Decision History: Scenario 1 — Billing Explosion',
      });
    } else if (robertBand === 'mixed') {
      artifact = Artifact.renderArtifactCard({
        variant: 'neutral',
        headerFrom: 'Robert Klein',
        headerSubject: 'Re: my billing issue',
        quote: `I guess it's being handled. The person I spoke with was polite enough. I still don't feel like anyone really gets that this is the third month in a row — it got fixed, but I'm not convinced it won't happen again. We'll see.`,
        rating: 'Rating: 3/5 stars',
        logTag: 'Logged to Decision History: Scenario 1 — Billing Explosion',
      });
    } else { // weak
      artifact = Artifact.renderArtifactCard({
        variant: 'escalation',
        headerFrom: 'Escalations Queue (Auto-Generated)',
        headerSubject: 'Account #88291 — Flagged for Retention Review',
        quote: `Robert Klein's account has been flagged following today's contact. Customer remains dissatisfied after a third recurrence of a previously "resolved" billing issue and stated he "still doesn't feel heard." Customer indicated he may request a supervisor and is considering cancellation. Retention team to review within 3 business days.`,
        rating: 'Rating: 1/5 stars',
        logTag: 'Logged to Decision History: Scenario 1 — Billing Explosion',
      });
    }

    return div({ class: 'content-column' }, [
      div({ class: 'act-transition__clock', style: 'margin-bottom: 12px;' }, [
        span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
        span({}, '11:15 AM · Three Hours Later'),
      ]),
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'Three Hours Later...'),
      p({ class: 'text-muted', style: 'margin-bottom: 12px;' }, 'What happens after the call ends is part of the outcome too.'),
      artifact,
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 18: Private Reflection ----
  HAC.registerScreen('screen-18', () => {
    let value = HAC.shiftState.get().reflections.act1;
    const box = ReflectionBox.renderReflectionBox({
      prompt: 'Think back to the moment things got harder with Robert. What\'s one thing you\'d do differently if you could rewind to that exact moment?',
      initialValue: value,
      onSave: (v) => { value = v; HAC.shiftState.update('reflections', { act1: v }); },
    });
    const continueBtn = button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 20px;' }, 'Continue');
    HAC.attachGentleNudge(continueBtn, [box.textareaEl], () => HAC.advance());

    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 12px;' }, 'Take a Moment.'),
      // Jordan reflective per QA doc §Screen 18
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'jordan', expression: 'thinking', label: HAC.learnerName() + ' · Reflecting', size: 'small' },
      ]),
      box,
      continueBtn,
    ]);
  });

  // ---- Screen 19: Act 2 Transition ----
  HAC.registerScreen('screen-19', () => {
    const perf = HAC.shiftState.get().performance;
    HAC.shiftState.update('progress', { scenarioProgress: 2 });
    if (HAC.Audio) HAC.Audio.play('transition');
    return div({ class: 'content-column' }, [
      div({ class: 'act-transition' }, [
        div({ class: 'act-transition__clock' }, [
          span({ class: 'act-transition__clock-dot', 'aria-hidden': 'true' }),
          span({}, '2:00 PM · Afternoon Shift'),
        ]),
        div({ class: 'act-transition__eyebrow' }, 'Scenario 2 of 4'),
        h2({ class: 'act-transition__title', 'data-screen-heading': true, tabIndex: -1 }, 'The Public Embarrassment'),
        // Diane preview per QA doc §Screen 19 — signals public pressure
        HAC.CharacterArt.renderCharacterStage([
          { characterKey: 'diane', expression: 'frustrated', label: 'Diane · Approaching', size: 'medium' },
        ]),
        p({ class: 'act-transition__lede' },
          "The lobby is busy. Diane storms in, voice raised, in front of six other waiting customers."),
        p({ class: 'act-transition__context' },
          `Your morning's outcome doesn't reset your calm baseline — you're walking in with CSAT ${Math.round(perf.csat)} and Risk ${Math.round(perf.escalationRisk)}, carried straight from Robert.`),
        div({ class: 'act-transition__cta' }, [
          button({ class: 'btn btn--primary btn--large', onClick: () => HAC.advance() }, 'BEGIN SCENARIO'),
        ]),
      ]),
    ]);
  });

})(window.HAC);

/**
 * ACT 3 SCREENS — Mark, The Repeat Complainer / Live Chat (Screens 24-25)
 * Source: Blueprint §2 (Screen Inventory Act 3), §6.4 (Decision Tree)
 *
 * Structurally distinct from Acts 1-2 by design (Learning Science Review
 * §5.1): this is the only scenario centered on the LEARNER's own emotional
 * regulation under personal insult, not on reading/responding to the
 * customer's emotional state. Single decision point, no recovery branch —
 * matches source structure exactly. This is intentional and should not be
 * "harmonized" with the other three scenarios' shape.
 */

(function (HAC) {
  const { div, h2, p, span, button } = HAC.dom;
  const { ChatWindow, DecisionGroup, ReflectionBox } = HAC;

  // ---- Screen 24: DP3 - Mark's Insult (Live Chat) ----
  HAC.registerScreen('screen-24', () => {
    const decisionSlot = div({ style: 'margin-top: 16px;' });

    const chat = ChatWindow.renderChatWindow({
      customerName: 'Mark',
      characterKey: 'mark',
      expression: 'angry',
      message: '"I\'m done with your incompetent team. This is the SEVENTH time I\'ve had to deal with you people. You\'re all brain-dead. Just do your job for once."',
      // Held longer than a standard message (Art Direction §7.4/§9) —
      // lets the weight of the personal insult land before the choice appears.
      typingDelayMs: 1300,
      onMessageShown: () => {
        // Play Mark's voice-over (production audio bible allows chat VO)
        if (HAC.Audio && HAC.Audio.playVO) HAC.Audio.playVO('MARK_001');
        const choices = [
          { key: 'A', text: '"Mark, I want to help you, and I will. I do need to ask that we keep the conversation respectful so I can focus entirely on solving this for you. Can we do that?"' },
          { key: 'B', text: '"I understand you\'re frustrated. Let me go ahead and escalate this straight to my manager so someone more senior can take over handling it for you."' },
          { key: 'C', text: '[Ignores the insult entirely and keeps troubleshooting the technical issue as if nothing was said, hoping he calms down on his own]' },
        ];

        const group = DecisionGroup.renderDecisionGroup(choices, (key) => {
          HAC.shiftState.update('decisions', { dp3Choice: key });

          const deltas = { A: [12, -12], B: [2, 4], C: [-8, 10] };
          const [csatD, riskD] = deltas[key];
          HAC.shiftState.applyScoreDelta(csatD, riskD);

          if (key === 'A') {
            HAC.shiftState.update('flags', { badgeBoundarySetter: true });
            HAC.shiftState.incrementEmpathyScore(20);
          }

          HAC.shiftState.appendDecision({
            screenId: 'screen-24', choiceLabel: `DP3: ${key}`,
            outcomeSummary: key === 'A' ? 'Set a professional boundary — Boundary Setter badge unlocked'
              : key === 'B' ? 'Deflected to manager without addressing the behavior'
              : 'Ignored the insult — avoidance, not resolution',
            csatDelta: csatD, riskDelta: riskD,
          });

          if (key === 'A') {
            if (HAC.Audio) HAC.Audio.play('badge-unlock');
            decisionSlot.appendChild(
              div({ class: 'badge-unlock', role: 'status', 'aria-live': 'polite' }, [
                span({ class: 'badge-unlock__icon', 'aria-hidden': 'true' }, '🛡️'),
                div({}, [
                  div({ class: 'badge-unlock__title' }, 'Boundary Setter — badge earned'),
                  div({ class: 'badge-unlock__desc' }, 'You set a professional boundary without losing composure.'),
                  div({ class: 'badge-unlock__meta' }, 'First time this skill was required · Added to your shift record'),
                ]),
              ])
            );
            // 1400ms hold — long enough for the punch-in + shine sweep
            // to fully land (roughly 700ms + 400ms delay + 900ms sweep),
            // short enough that skimming users don't feel stuck.
            setTimeout(() => HAC.advance(), 1400);
          } else {
            HAC.advance();
          }
        }, "Mark just used a personal insult. How do you set the boundary?");

        decisionSlot.appendChild(
          h2({ class: 'text-body-medium', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' },
            "Mark just used a personal insult. How do you set the boundary?")
        );
        decisionSlot.appendChild(group);
      },
    });

    return div({ class: 'content-column' }, [
      h2({ class: 'sr-only', 'data-screen-heading': true, tabIndex: -1 }, 'Scenario 3 — Live Chat with Mark'),
      p({ class: 'text-muted', style: 'margin-bottom: 12px;' }, "Mark's 7th contact in 30 days — combined opening + personal insult."),
      div({ style: 'display: flex; gap: 20px; align-items: flex-start; margin-bottom: 12px;' }, [
        div({ class: 'character-scene__portrait', style: 'flex-shrink: 0;' }, [
          (() => {
            const img = document.createElement('img');
            img.src = HAC.CharacterArt.resolveCharacterImage('mark', 'frustrated');
            img.alt = 'Mark — customer in chat';
            img.onerror = () => { img.style.display = 'none'; };
            return img;
          })(),
        ]),
        div({ style: 'flex: 1; min-width: 0;' }, [chat]),
      ]),
      decisionSlot,
    ]);
  });

  // ---- Screen 25: Comparative Reflection (All 3 Scenarios) ----
  HAC.registerScreen('screen-25', () => {
    const scenarioCards = [
      { icon: '🤝', title: 'Scenario 1 — Robert', skill: 'Empathize & Apologize Under Fire' },
      { icon: '🧘', title: 'Scenario 2 — Diane', skill: 'Calm Body Language & Redirection' },
      { icon: '🛡️', title: 'Scenario 3 — Mark', skill: 'Professional Boundary-Setting' },
    ];

    const continueBtn = button({ class: 'btn btn--primary btn--full-width', onClick: () => HAC.advance() }, 'Continue');

    return div({ class: 'content-column' }, [
      // Item 17: Mark post-scenario reflection, performance-based.
      (() => {
        const c = HAC.shiftState.get().decisions.dp3Choice;
        const markReflection = c === 'A'
          ? 'Good boundary. You didn\'t reward the repeated aggressive contact, but you also didn\'t abandon the customer. That balance protects both trust and the team.'
          : c === 'B'
          ? 'You stayed polite, but the response was open-ended — it didn\'t address the repeated pattern. A repeat complaint needs structure, or it simply repeats. Politeness alone won\'t hold the line.'
          : 'That response either invites more repeated escalation or makes Mark feel dismissed. A repeat complaint needs a calm, explicit boundary — not defensiveness, and not an overpromise.';
        return div({ style: 'margin-bottom: 28px;' }, [
          div({ class: 'act-transition__eyebrow', style: 'margin-bottom: 12px;' }, 'Scenario 3 Debrief · Mark'),
          HAC.SarahPanel.renderSarahReminder(markReflection, c === 'A' ? 'encouraging' : 'concerned', null, { suppressTTS: true }),
        ]);
      })(),
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 20px;' }, 'One Shift, Three Different Skills.'),
      div({ style: 'display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap;' }, scenarioCards.map((s) =>
        div({ class: 'dialogue-card', style: 'flex: 1; min-width: 160px; display: block; text-align: center; padding: 16px;' }, [
          div({ style: 'font-size: 24px; margin-bottom: 8px;' }, s.icon),
          div({ class: 'text-body-medium', style: 'margin-bottom: 4px;' }, s.title),
          div({ class: 'text-muted', style: 'font-size: 12px;' }, s.skill),
        ])
      )),
      p({ class: 'text-muted', style: 'margin: 16px 0; font-size: 13px;' }, 'One final call is coming in before the shift ends.'),
      continueBtn,
    ]);
  });

})(window.HAC);

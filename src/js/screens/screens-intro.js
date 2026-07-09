/**
 * INTRODUCTION SCREENS — Act 0 (Screens 01–09)
 * Source: Blueprint §2 (Screen Inventory, Act 0)
 *
 * Implements Screens 01, 02, 03/04 (consolidated per Blueprint §2.1 note),
 * 05, 06, 07, 08 (EAR framework, repositioned here per Blueprint §2 Screen
 * 08 recommendation — taught early since Sarah references it as already-
 * known starting in Act 1), and 09 (shift map overview).
 */

(function (HAC) {
  const { div, h2, p, button, span, input } = HAC.dom;
  const { SarahPanel } = HAC;

  // ---- Screen 01: Pre-Shift Briefing ----
  HAC.registerScreen('screen-01', () => {
    const wrapper = div({
      class: 'content-column',
      style: 'min-height: 60vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12px;',
    }, [
      p({ class: 'text-body', style: 'font-style: italic; opacity: 0.85;' }, 'Every customer has a story.'),
      p({ class: 'text-body', style: 'font-style: italic; opacity: 0.85;' }, 'Every decision has a consequence.'),
      p({ class: 'text-screen-header', style: 'margin-top: 8px;', 'data-screen-heading': true, tabIndex: -1 }, 'Are you ready for your shift?'),
      button({
        class: 'btn btn--primary btn--large',
        style: 'margin-top: 24px;',
        onClick: () => HAC.advance(),
      }, 'Begin'),
    ]);
    return wrapper;
  });

  // ---- Screen 02: Welcome / Sarah Introduction ----
  HAC.registerScreen('screen-02', () => {
    HAC.shiftState.update('progress', { scenarioProgress: 0 });
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 20px;' }, 'Welcome to Your Shift'),
      SarahPanel.renderSarahDiagnostic(
        "Today won't be a typical training course. You'll be stepping into a real customer service shift where every decision has consequences.",
        null, null, 'SARAH_001'
      ),
      div({ class: 'text-body', style: 'margin: 24px 0 12px;' }, "What you'll experience:"),
      div({ style: 'display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px;' }, [
        '✓ Angry Customers', '✓ Public Escalations', '✓ Difficult Conversations', '✓ End-of-Shift Review',
      ].map((t) => div({ class: 'text-body' }, t))),
      // Item 3: baseline explanation
      div({ class: 'dialogue-card', style: 'padding: 16px; margin-bottom: 24px;' }, [
        div({ class: 'text-body' }, [
          'Your shift starts with today\'s service baseline: ',
          span({ style: 'font-weight: 700;' }, 'CSAT 75'),
          ' and ',
          span({ style: 'font-weight: 700;' }, 'Escalation Risk 15'),
          '. Every decision you make can move these numbers up or down.',
        ]),
      ]),
      button({ class: 'btn btn--primary btn--large btn--full-width', onClick: () => HAC.advance() }, 'START MY SHIFT'),
    ]);
  });

  // ---- Screen 03: Today's Objectives ----
  // (Consolidated from source Slides 3-7 template-iteration screens,
  // per Blueprint §2.1 note — every distinct piece of content preserved,
  // redundant chrome iterations removed.)
  HAC.registerScreen('screen-03', () => {
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' }, "Today's Objectives"),
      p({ class: 'text-muted', style: 'margin-bottom: 20px;' }, 'By the end of this simulation, you will be able to:'),
      div({ style: 'display: flex; flex-direction: column; gap: 10px; margin-bottom: 32px;' }, [
        'Identify the emotional trigger behind an angry customer\'s complaint.',
        'Apply the EAR framework to structure an effective first response.',
        'Use CRM history to personalize the response without sounding defensive.',
        'Select recovery language that reduces escalation risk.',
        'Set a professional boundary with a repeat complainer.',
        'Evaluate how each response affects CSAT, escalation risk, and customer trust.',
      ].map((t, i) => div({ class: 'dialogue-card', style: 'padding: 14px 16px; display: flex; gap: 12px; align-items: flex-start;' }, [
        span({ style: 'font-weight: 700; color: var(--color-accent-hover); flex-shrink: 0;' }, String(i + 1) + '.'),
        span({ class: 'text-body' }, t),
      ]))),
      button({ class: 'btn btn--primary btn--full-width', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 04: Meet Your Team ----
  HAC.registerScreen('screen-04', () => {
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 20px;' }, 'Meet Your Team'),
      HAC.CharacterArt.renderCharacterScene({
        characterKey: 'sarah',
        expression: 'encouraging',
        name: 'Coach Sarah · Senior CX Mentor',
        text: "I'll be with you throughout the shift to provide data-driven insights and support when things get tough.",
      }),
      div({ style: 'margin-top: 20px;' }, [
        HAC.CharacterArt.renderCharacterScene({
          characterKey: 'jordan',
          expression: 'professional',
          name: 'You · CX Associate · 6 Months Experience',
          text: "Goal: Handle the 'Peak Hour' shift without supervisor intervention.",
        }),
      ]),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 24px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 05: Name Capture ----
  HAC.registerScreen('screen-05', () => {
    let currentValue = HAC.shiftState.get().learner.name || '';
    const inputEl = input({
      class: 'decision-card',
      type: 'text',
      placeholder: 'Type your name here...',
      maxLength: 40,
      value: currentValue,
      style: 'width: 100%; font-size: 16px; padding: 14px 16px;',
      onInput: (e) => { currentValue = e.target.value; },
    });

    const continueBtn = button({
      class: 'btn btn--primary btn--full-width',
      style: 'margin-top: 16px;',
      onClick: () => {
        const trimmed = currentValue.trim();
        if (!trimmed) {
          inputEl.focus();
          return;
        }
        HAC.shiftState.update('learner', { name: trimmed });
        HAC.advance();
      },
    }, 'CONTINUE');

    return div({ class: 'content-column' }, [
      h2({ class: 'text-screen-header', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 8px;' }, 'Before we begin — what\'s your name?'),
      p({ class: 'text-muted', style: 'margin-bottom: 20px;' }, "We'll personalize your coaching and performance review using this."),
      // Jordan visible subtly at the workstation per QA doc §Screen 05
      div({ style: 'display: flex; align-items: center; gap: 20px; margin-bottom: 20px;' }, [
        HAC.CharacterArt.renderCharacterInline({ characterKey: 'jordan', expression: 'neutral', label: HAC.learnerName() + ' · You', size: 'small' }),
        div({ style: 'flex: 1;' }, [inputEl]),
      ]),
      continueBtn,
    ]);
  });

  // ---- Screen 06: Workstation Welcome ----
  HAC.registerScreen('screen-06', () => {
    const name = HAC.shiftState.get().learner.name || 'there';
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 20px;' }, 'Morning Shift: 8:00 AM'),
      p({ class: 'text-body', style: 'margin-bottom: 20px;' }, 'Welcome to your workstation.'),
      // Jordan at workstation per QA doc §Screen 06 — small inline portrait next to Sarah's coaching card
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'jordan', expression: 'neutral', label: HAC.learnerName() + ' · You', size: 'small' },
      ]),
      SarahPanel.renderSarahDiagnostic(
        `Hi ${name}! I'm Sarah, your Senior Coach. We have a busy shift ahead. Before we dive into the queue, what should we call you? — Got it, ${name}. Let's get started.`,
        null, 'encouraging', 'SARAH_002'
      ),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 24px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 07: Why Customers Get Angry ----
  HAC.registerScreen('screen-07', () => {
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 20px;' }, 'Why Customers Really Get Angry'),
      // Sarah explaining per QA doc §Screen 07 — visual-only (no VO), her coaching insight anchors the concept
      HAC.CharacterArt.renderCharacterStage([
        { characterKey: 'sarah', expression: 'explaining', label: 'Coach Sarah', size: 'medium' },
      ]),
      div({ class: 'dialogue-card', style: 'display: block;' }, [
        div({ class: 'text-label', style: 'margin-bottom: 8px;' }, 'Root Cause #1: The Expectation Gap'),
        div({ class: 'text-body' }, "Customer expected X, but received Y. The anger isn't just about the delay; it's about the broken promise."),
      ]),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 24px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 08: EAR Framework Introduction ----
  // Repositioned here from the source deck's end-of-course placement,
  // per Blueprint §2 Screen 08 recommendation: Sarah references EAR as
  // already-known starting in Act 1, so it must be taught before that.
  HAC.registerScreen('screen-08', () => {
    HAC.shiftState.update('flags', { earFrameworkTaught: true });

    const rows = [
      { letter: 'E', title: 'EMPATHIZE', desc: "Recognize and acknowledge the customer's emotions", good: "'I understand why this is frustrating.'", bad: "'You need to calm down.'" },
      { letter: 'A', title: 'APOLOGIZE', desc: 'Take ownership of the customer experience', good: "'I'm sorry we put you through this.'", bad: "'That wasn't my department.'" },
      { letter: 'R', title: 'RESOLVE', desc: 'Explain the next action clearly', good: "'I'm staying with you until we find a solution.'", bad: "'Someone will contact you.'" },
    ];

    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 4px;' }, 'Customer Recovery Toolkit: The EAR Framework'),
      p({ class: 'text-muted', style: 'margin-bottom: 24px;' }, 'Three essential steps for turning frustration into loyalty'),
      div({ style: 'display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px;' }, rows.map((r) =>
        div({ class: 'dialogue-card', style: 'display: block;' }, [
          div({ style: 'display: flex; align-items: center; gap: 10px; margin-bottom: 8px;' }, [
            div({ class: 'identity-marker', style: 'background: var(--color-success); width: 32px; height: 32px; font-size: 14px;' }, r.letter),
            span({ class: 'text-body-medium' }, r.title),
          ]),
          p({ class: 'text-muted', style: 'margin-bottom: 10px;' }, r.desc),
          p({ class: 'text-body', style: 'color: var(--color-success); margin-bottom: 4px;' }, `✔ ${r.good}`),
          p({ class: 'text-body', style: 'color: var(--color-danger);' }, `✘ ${r.bad}`),
        ])
      )),
      SarahPanel.renderSarahReminder(
        'These three steps work together. When you empathize first, your apology feels genuine. When you apologize, customers are ready to hear your solution.',
        'explaining', 'SARAH_003'
      ),
      button({ class: 'btn btn--primary btn--full-width', style: 'margin-top: 24px;', onClick: () => HAC.advance() }, 'Continue'),
    ]);
  });

  // ---- Screen 09: Shift Map Overview ----
  HAC.registerScreen('screen-09', () => {
    const name = HAC.shiftState.get().learner.name || 'there';
    return div({ class: 'content-column' }, [
      h2({ class: 'text-chapter-title', 'data-screen-heading': true, tabIndex: -1, style: 'margin-bottom: 12px;' }, `Good morning, ${name}.`),
      p({ class: 'text-body', style: 'margin-bottom: 24px;' }, "Today you're taking the customer support desk for a full shift — every call, every decision, yours to handle."),
      div({ style: 'margin-bottom: 24px;' }, [
        HAC.ShiftTimeline.renderShiftTimeline(0, false),
      ]),
      HAC.SarahPanel.renderSarahReminder(
        "Your decisions today carry forward — a rough start can still end in a strong save, and a strong start can still go sideways. I'll be with you throughout. Let's see how you handle it.",
        'encouraging', 'SARAH_004'
      ),
      button({
        class: 'btn btn--primary btn--large btn--full-width',
        style: 'margin-top: 20px;',
        onClick: () => {
          HAC.shiftState.update('progress', { scenarioProgress: 1 });
          HAC.advance();
        },
      }, 'BEGIN SHIFT'),
    ]);
  });

})(window.HAC);

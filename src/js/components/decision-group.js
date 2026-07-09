/**
 * DECISION GROUP COMPONENT
 * Source: Blueprint §3.6 — the core interaction of the entire experience.
 * Renders a set of choice cards, handles selection state, and fires a
 * callback with the chosen key. Never a red/green correctness flash
 * (Phase 1 §3 rule 2) — this component has no concept of "correct,"
 * only "selected."
 */

(function (HAC) {
  const { div, button, span } = HAC.dom;

  /**
   * @param {Array<{key: string, text: string, contextTag?: string}>} choices
   * @param {(key: string) => void} onSelect
   * @param {string} ariaLabel
   */
  function renderDecisionGroup(choices, onSelect, ariaLabel) {
    let resolved = false;
    const cardRefs = {};

    function handleSelect(key) {
      if (resolved) return;
      resolved = true;
      Object.entries(cardRefs).forEach(([k, card]) => {
        card.disabled = true;
        card.setAttribute('aria-checked', String(k === key));
        card.classList.add(k === key ? 'decision-card--selected' : 'decision-card--unselected');
      });
      // Small delay so the selected-state animation (Art Direction §8,
      // 200ms) is visible before the screen advances.
      setTimeout(() => onSelect(key), 220);
    }

    const group = div({ class: 'decision-group', role: 'radiogroup', 'aria-label': ariaLabel },
      choices.map((choice) => {
        const card = button({
          class: 'decision-card',
          role: 'radio',
          'aria-checked': 'false',
          onClick: () => handleSelect(choice.key),
        }, [
          div({ class: 'decision-card__row' }, [
            span({ class: 'decision-card__label' }, choice.key),
            span({ class: 'decision-card__text' }, choice.text),
          ]),
          choice.contextTag
            ? div({ class: 'decision-card__context-tag' }, [span({}, `✓ ${choice.contextTag}`)])
            : null,
        ]);
        cardRefs[choice.key] = card;
        return card;
      })
    );

    return group;
  }

  HAC.DecisionGroup = { renderDecisionGroup };
})(window.HAC);

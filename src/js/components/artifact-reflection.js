/**
 * ARTIFACT CARD & REFLECTION BOX COMPONENTS
 * Source: Blueprint §2 Screen 17, §3.10, §3.13 Gap 2
 */

(function (HAC) {
  const { div, span, textarea, p } = HAC.dom;

  /**
   * @param {object} config
   *   variant: 'positive' | 'escalation'
   *   headerFrom, headerSubject
   *   quote: string
   *   rating: string | null (e.g. "4/5 stars")
   *   logTag: string
   */
  function renderArtifactCard(config) {
    const { variant, headerFrom, headerSubject, quote, rating, logTag } = config;
    return div({ class: `artifact-card artifact-card--${variant}` }, [
      div({ class: 'artifact-card__header' }, [
        div({}, [span({}, 'From: '), span({}, headerFrom)]),
        div({ style: 'margin-top: 2px;' }, [span({}, 'Subject: '), span({}, headerSubject)]),
      ]),
      div({ class: 'artifact-card__body' }, [
        p({ class: 'artifact-card__quote' }, quote),
        rating ? div({ class: 'artifact-card__rating' }, rating) : null,
        logTag ? div({ class: 'artifact-card__log-tag' }, `📌 ${logTag}`) : null,
      ]),
    ]);
  }

  /**
   * @param {object} config
   *   prompt: string
   *   placeholder: string
   *   stateSection, stateKey — e.g. 'reflections', 'act1' for autosave wiring
   *   onContinue: (value: string) => void
   */
  function renderReflectionBox(config) {
    const { prompt, placeholder, initialValue, onSave } = config;
    let saveTimeout = null;

    const savedIndicator = span({ class: 'reflection-box__saved' }, '');

    const area = textarea({
      class: 'reflection-box__textarea',
      placeholder: placeholder || 'Type your reflection here (this is for you — not graded)...',
      value: initialValue || '',
      onInput: (e) => {
        onSave(e.target.value);
        // Small "Saved" confirmation micro-interaction — gives the
        // reflection box the same "this is a real application" presence
        // as everything else, without adding any validation pressure
        // (Blueprint §3.10 — no forced completion, ever).
        savedIndicator.textContent = '';
        savedIndicator.classList.remove('reflection-box__saved--visible');
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
          savedIndicator.textContent = '✓ Saved';
          savedIndicator.classList.add('reflection-box__saved--visible');
        }, 600);
      },
    });

    const node = div({ class: 'reflection-box' }, [
      div({ class: 'reflection-box__prompt-row' }, [
        p({ class: 'text-body-medium', style: 'margin-bottom: 4px;' }, prompt),
      ]),
      div({ class: 'reflection-box__field-wrap' }, [area]),
      div({ class: 'reflection-box__footer' }, [
        p({ class: 'reflection-box__not-graded' }, 'Not graded — this is for your own reflection.'),
        savedIndicator,
      ]),
    ]);
    node.textareaEl = area; // exposed for HAC.attachGentleNudge
    return node;
  }

  HAC.Artifact = { renderArtifactCard };
  HAC.ReflectionBox = { renderReflectionBox };
})(window.HAC);

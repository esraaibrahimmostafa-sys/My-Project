/**
 * CHARACTER ART — production PNG integration
 *
 * PIXEL-ANALYSIS-CONFIRMED CHARACTER-TO-BATCH MAPPING:
 *   Batch 1 (char_18–27): warm-toned skin, soft brown hair    → DIANE
 *   Batch 2 (char_28–37): cooler face, lighter hair, male     → ROBERT
 *   Batch 3 (char_38–47): neutral skin, dark suit consistently → JORDAN (learner)
 *   Batch 4 (char_48–57): teal-tinted, darker hair           → SARAH
 *
 * MARK and SANDRA come from separate 5x2 sprite sheets that were extracted
 * into 10 individual poses each:
 *   Mark:   mark_01_neutral through mark_10_positive_ending
 *   Sandra: sandra_01_neutral_professional through sandra_10_thanking_agent
 *
 * Each 10-pose set uses the same standard expression indexing:
 *   0 = neutral    1 = calm/listening   2 = attentive   3 = warm/positive
 *   4 = explaining 5 = concerned/worried 6 = frustrated 7 = angry/upset
 *   8 = relieved   9 = confident/thanking
 */

(function (HAC) {
  const CHAR_PATH = 'assets/images/characters/cutouts/';

  // The learner (Jordan) is a first-person role, not a visible NPC.
  // Per product decision, the learner never sees a Jordan avatar — they
  // ARE Jordan. Any attempt to render 'jordan' returns nothing so no
  // male agent portrait can ever appear, even from a missed call site.
  const SUPPRESSED_CHARACTERS = new Set(['jordan']);

  // Character batches — pixel-analysis confirmed
  const CHAR_BATCHES = {
    diane:  { start: 18, expressions: { neutral: 0, calm: 1, listening: 2, encouraging: 3, explaining: 4, concerned: 5, frustrated: 6, angry: 7, relieved: 8, confident: 9 } },
    robert: { start: 28, expressions: { neutral: 0, calm: 1, listening: 2, encouraging: 3, explaining: 4, concerned: 5, frustrated: 6, angry: 7, relieved: 8, confident: 9 } },
    jordan: { start: 38, expressions: { neutral: 0, calm: 1, listening: 2, confident: 3,   explaining: 4, concerned: 5, thinking: 6,   focused: 7,   relieved: 8, professional: 9 } },
    sarah:  { start: 48, expressions: { neutral: 0, calm: 1, listening: 2, encouraging: 3, explaining: 4, concerned: 5, frustrated: 6, warm: 7,      relieved: 8, confident: 9 } },
  };

  // Mark and Sandra come from named files (extracted from sprite sheets)
  const NAMED_CHARACTERS = {
    mark: {
      neutral:              'mark_01_neutral.png',
      calm:                 'mark_02_reading_messages.png',
      listening:            'mark_03_typing_quickly.png',
      concerned:            'mark_04_looking_annoyed.png',
      frustrated:           'mark_05_rolling_eyes.png',
      angry:                'mark_06_visible_frustration.png',
      defensive:            'mark_07_cross_arm_phone.png',
      calmer:               'mark_08_calmer.png',
      appreciative:         'mark_09_appreciating_support.png',
      relieved:             'mark_10_positive_ending.png',
    },
    sandra: {
      neutral:              'sandra_01_neutral_professional.png',
      explaining:           'sandra_02_explaining_payment_failure.png',
      concerned:            'sandra_03_worried_customers_waiting.png',
      focused:              'sandra_04_looking_at_pos_tablet.png',
      frustrated:           'sandra_05_overwhelmed.png',
      urgent:               'sandra_06_asking_urgently.png',
      listening:            'sandra_07_listening_carefully.png',
      hopeful:              'sandra_08_hopeful.png',
      relieved:             'sandra_09_relieved.png',
      grateful:             'sandra_10_thanking_agent.png',
    },
  };

  /** Map escalation risk (0–100) to an expression name */
  function moodToExpression(risk) {
    if (risk >= 70) return 'angry';
    if (risk >= 45) return 'frustrated';
    if (risk >= 25) return 'concerned';
    return 'neutral';
  }

  /** Resolve character + expression to a filesystem path */
  function resolveCharacterImage(characterKey, expression) {
    // Named characters (Mark, Sandra) — direct file lookup
    if (NAMED_CHARACTERS[characterKey]) {
      const map = NAMED_CHARACTERS[characterKey];
      const file = map[expression] || map['neutral'];
      return CHAR_PATH + file;
    }
    // Batched characters — expression → index → filename
    const batch = CHAR_BATCHES[characterKey];
    if (!batch) return CHAR_PATH + 'char_18.png'; // safety fallback
    const expMap = batch.expressions;
    const expIdx = expMap[expression] !== undefined ? expMap[expression]
                 : expMap['neutral'] !== undefined ? expMap['neutral'] : 0;
    const fileNum = batch.start + expIdx;
    return `${CHAR_PATH}char_${fileNum}.png`;
  }

  /**
   * Small circular avatar — for chat, active-call badge, etc.
   * @param {string} characterKey
   * @param {string} expression
   * @param {number} size — px diameter
   */
  function renderCharacterAvatar(characterKey, expression = 'neutral', size = 48) {
    if (SUPPRESSED_CHARACTERS.has(characterKey)) {
      const empty = document.createElement('span');
      empty.style.display = 'none';
      return empty;
    }
    const src = resolveCharacterImage(characterKey, expression);
    const img = document.createElement('img');
    img.src = src;
    img.alt = characterKey.charAt(0).toUpperCase() + characterKey.slice(1);
    img.width = size;
    img.height = size;
    img.style.cssText = [
      `width:${size}px`, `height:${size}px`,
      'border-radius:50%',
      'object-fit:cover',
      'object-position:center top',
      'flex-shrink:0',
      'background:#e8eaed',
    ].join(';');
    img.onerror = () => { img.style.display = 'none'; };
    return img;
  }

  /**
   * SCENE-COMPOSITION render — the primary character display.
   * 160×240 portrait beside dialogue card with a connecting pointer.
   */
  function renderCharacterScene(config) {
    const { characterKey, expression, name, text, compact } = config;
    const suppressed = SUPPRESSED_CHARACTERS.has(characterKey);
    const src = suppressed ? null : resolveCharacterImage(characterKey, expression || 'neutral');

    const dialogueBody = document.createElement('div');
    dialogueBody.className = 'dialogue-card';
    const nameEl = document.createElement('div');
    nameEl.className = 'dialogue-card__name';
    nameEl.textContent = name || characterKey;
    dialogueBody.appendChild(nameEl);
    const textEl = document.createElement('div');
    textEl.className = 'dialogue-card__text';
    textEl.textContent = text;
    dialogueBody.appendChild(textEl);

    const dialogueWrap = document.createElement('div');
    dialogueWrap.className = 'character-scene__dialogue';
    dialogueWrap.appendChild(dialogueBody);

    const scene = document.createElement('div');
    scene.className = 'character-scene' + (compact ? ' character-scene--compact' : '');

    // Learner (jordan) never gets a portrait — render the dialogue only,
    // full-width, so no male agent avatar is ever shown.
    if (!suppressed) {
      const portrait = document.createElement('div');
      portrait.className = 'character-scene__portrait';
      const img = document.createElement('img');
      img.src = src;
      img.alt = name || characterKey;
      img.onerror = () => { portrait.style.display = 'none'; };
      portrait.appendChild(img);
      scene.appendChild(portrait);
    } else {
      scene.classList.add('character-scene--no-portrait');
    }

    scene.appendChild(dialogueWrap);
    return scene;
  }

  /**
   * COMPACT STANDALONE PORTRAIT
   * Used for screens where a character should be visually present but not
   * the primary interaction (workstation shots, reflection screens, dashboard).
   * Renders a 120×180 portrait card that sits inline in the content column.
   * Accepts optional label for identity clarity.
   */
  function renderCharacterInline(config) {
    const { characterKey, expression, label, size } = config;
    // Suppress the learner avatar entirely.
    if (SUPPRESSED_CHARACTERS.has(characterKey)) {
      const empty = document.createElement('div');
      empty.style.display = 'none';
      return empty;
    }
    const src = resolveCharacterImage(characterKey, expression || 'neutral');
    const w = size === 'small' ? 90 : size === 'large' ? 180 : 130;
    const h = Math.round(w * 1.44);

    const portrait = document.createElement('div');
    portrait.className = 'character-inline';
    portrait.style.cssText = `display:inline-flex;flex-direction:column;align-items:center;gap:6px;`;

    const frame = document.createElement('div');
    frame.style.cssText = `width:${w}px;height:${h}px;overflow:visible;background:transparent;`;

    const img = document.createElement('img');
    img.src = src;
    img.alt = label || characterKey;
    img.style.cssText = 'width:100%;height:100%;object-fit:contain;object-position:center bottom;display:block;filter:drop-shadow(0 8px 14px rgba(27,42,74,0.18));';
    img.onerror = () => { portrait.style.display = 'none'; };
    frame.appendChild(img);
    portrait.appendChild(frame);

    if (label) {
      const lbl = document.createElement('div');
      lbl.style.cssText = 'font-size:11px;font-weight:600;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.04em;';
      lbl.textContent = label;
      portrait.appendChild(lbl);
    }
    return portrait;
  }

  /**
   * Horizontal row of character portraits. The learner (jordan) is
   * filtered out entirely — if that leaves no characters, the stage
   * renders nothing (no empty box, no layout gap).
   */
  function renderCharacterStage(characters) {
    const visible = characters.filter((c) => !SUPPRESSED_CHARACTERS.has(c.characterKey));
    if (visible.length === 0) {
      const empty = document.createElement('div');
      empty.style.display = 'none';
      return empty;
    }
    const stage = document.createElement('div');
    stage.className = 'character-stage';
    stage.style.cssText = 'display:flex;gap:20px;justify-content:center;align-items:flex-end;margin-bottom:16px;flex-wrap:wrap;';
    visible.forEach((c) => stage.appendChild(renderCharacterInline(c)));
    return stage;
  }

  function renderCharacterAvatarCompat(key, expression, size, _voId) {
    return renderCharacterAvatar(key, expression, size);
  }

  HAC.CharacterArt = {
    renderCharacterAvatar: renderCharacterAvatarCompat,
    renderCharacterScene,
    renderCharacterInline,
    renderCharacterStage,
    moodToExpression,
    resolveCharacterImage,
    renderAvatar: renderCharacterAvatarCompat,
  };
})(window.HAC);

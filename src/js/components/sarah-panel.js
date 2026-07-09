/**
 * COACH SARAH PANEL COMPONENT
 * Production QA correction: Sarah now appears as a proper scene
 * portrait beside her coaching dialogue, not a 32-44px circular icon.
 */

(function (HAC) {
  function _makePortrait(expression) {
    const src = HAC.CharacterArt.resolveCharacterImage('sarah', expression);
    const portrait = document.createElement('div');
    portrait.className = 'character-scene__portrait';
    const img = document.createElement('img');
    img.src = src;
    img.alt = 'Coach Sarah';
    img.onerror = () => { portrait.style.display = 'none'; };
    portrait.appendChild(img);
    return portrait;
  }

  function renderSarahReminder(text, expression = 'explaining', voId = null, options = {}) {
    const suppressTTS = options.suppressTTS === true;
    if (voId && HAC.Audio) {
      HAC.Audio.playVO(voId);
    } else if (HAC.TTS && !suppressTTS) {
      HAC.TTS.speak(text, 'sarah');
    }
    const portrait = _makePortrait(expression);

    const dialogueCard = document.createElement('div');
    dialogueCard.className = 'dialogue-card sarah-panel--reminder-card';
    dialogueCard.innerHTML = '<div class="dialogue-card__name">Coach Sarah</div><div class="text-sarah-dialogue"></div>';
    dialogueCard.querySelector('.text-sarah-dialogue').textContent = text;

    const dialogueWrap = document.createElement('div');
    dialogueWrap.className = 'character-scene__dialogue';
    dialogueWrap.appendChild(dialogueCard);

    const scene = document.createElement('div');
    scene.className = 'character-scene character-scene--sarah';
    scene.appendChild(portrait);
    scene.appendChild(dialogueWrap);
    return scene;
  }

  function renderSarahDiagnostic(text, scoreDelta = null, expression = null, voId = null, options = {}) {
    const suppressTTS = options.suppressTTS === true;
    if (voId && HAC.Audio) {
      HAC.Audio.playVO(voId);
    } else if (HAC.TTS && !suppressTTS) {
      HAC.TTS.speak(text, 'sarah');
    }
    const resolvedExpression = expression || (
      scoreDelta && scoreDelta.after < scoreDelta.before ? 'concerned' : 'encouraging'
    );
    const portrait = _makePortrait(resolvedExpression);

    const dialogueCard = document.createElement('div');
    dialogueCard.className = 'dialogue-card sarah-panel--diagnostic-card';
    const nameEl = document.createElement('div');
    nameEl.className = 'dialogue-card__name';
    nameEl.textContent = 'Coach Sarah';
    dialogueCard.appendChild(nameEl);
    const textEl = document.createElement('div');
    textEl.className = 'text-sarah-dialogue';
    textEl.textContent = text;
    dialogueCard.appendChild(textEl);
    if (scoreDelta) {
      const deltaEl = document.createElement('div');
      deltaEl.className = 'sarah-panel__score-delta';
      const spanEl = document.createElement('span');
      spanEl.textContent = scoreDelta.label + ': ' + scoreDelta.before + ' → ' + scoreDelta.after;
      deltaEl.appendChild(spanEl);
      dialogueCard.appendChild(deltaEl);
    }

    const dialogueWrap = document.createElement('div');
    dialogueWrap.className = 'character-scene__dialogue';
    dialogueWrap.appendChild(dialogueCard);

    const scene = document.createElement('div');
    scene.className = 'character-scene character-scene--sarah';
    scene.appendChild(portrait);
    scene.appendChild(dialogueWrap);
    return scene;
  }

  HAC.SarahPanel = { renderSarahReminder, renderSarahDiagnostic };
})(window.HAC);

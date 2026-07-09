/**
 * CHAT WINDOW COMPONENT
 * Source: Blueprint §3.4, §2 Screen 24, Art Direction §7.4, §9
 *
 * Renders a typing indicator with a variable delay before the customer's
 * message appears, then swaps to the message + a Decision Group for the
 * agent's response — reusing Decision Group rather than inventing a
 * chat-bubble-style choice UI, per Art Direction §7.4's explicit
 * cross-modality consistency requirement.
 */

(function (HAC) {
  const { div, span } = HAC.dom;

  /**
   * @param {object} config
   *   customerName, characterKey (for CharacterArt), expression
   *   message: string
   *   typingDelayMs: number — held slightly longer before a weighty
   *     message (e.g. an insult) to let tension build (Art Direction §7.4)
   *   onMessageShown: () => void — fires once the message finishes "arriving"
   */
  function renderChatWindow(config) {
    const { customerName, characterKey, expression, message, typingDelayMs, onMessageShown } = config;

    const bodyEl = div({ class: 'chat-window__body' });
    const typingEl = div({ class: 'chat-typing-indicator' }, [
      div({ class: 'chat-typing-indicator__dot' }),
      div({ class: 'chat-typing-indicator__dot' }),
      div({ class: 'chat-typing-indicator__dot' }),
    ]);
    bodyEl.appendChild(typingEl);

    const node = div({ class: 'chat-window' }, [
      div({ class: 'chat-window__header' }, [
        HAC.CharacterArt.renderCharacterAvatar(characterKey, 'neutral', 32),
        div({}, [
          div({ class: 'chat-window__header-name' }, customerName),
          div({ class: 'chat-window__header-status' }, 'typing...'),
        ]),
      ]),
      bodyEl,
    ]);

    setTimeout(() => {
      typingEl.remove();
      const statusEl = node.querySelector('.chat-window__header-status');
      if (statusEl) statusEl.textContent = 'Active now';
      bodyEl.appendChild(
        div({ class: 'chat-message' }, [
          HAC.CharacterArt.renderCharacterAvatar(characterKey, expression || 'neutral', 28),
          div({ class: 'chat-message__bubble' }, message),
        ])
      );
      if (HAC.TTS) HAC.TTS.speak(message, characterKey);
      if (HAC.Audio) HAC.Audio.play('chat-message-in');
      if (onMessageShown) onMessageShown();
    }, typingDelayMs || 700);

    return node;
  }

  HAC.ChatWindow = { renderChatWindow };
})(window.HAC);

# AUDIO ASSET SLOTS

This project ships without real audio because commercial voice, ambient,
and effect audio was outside the scope I could produce directly. The
JavaScript audio system is fully wired and looks for these files by name
at these paths — dropping in real MP3/OGG files here (matching filename
and reasonable length constraints, noted below) will activate them
throughout the course with no code changes required.

Audio triggers are muted by default (like the TTS toggle in the header
this project already ships with); a learner must opt in before any of
these files ever play.

## FILES EXPECTED

| Filename                | When it plays                                         | Suggested length |
|-------------------------|-------------------------------------------------------|------------------|
| `ambient-office.mp3`    | Softly, throughout the shift (loops)                  | 30-60s loop      |
| `phone-ring.mp3`        | Screen 13, Screen 26 — during the ringing state       | 1-2s loop        |
| `phone-connect.mp3`     | When a call transitions from ringing to connected     | 0.5-1s one-shot  |
| `chat-message-in.mp3`   | When a customer's chat message arrives (Screen 24)    | 0.3-0.5s one-shot|
| `notification.mp3`      | On CRM insight unlock, general in-app notifications   | 0.3-0.6s one-shot|
| `success.mp3`           | On strong decision outcomes (positive CSAT delta)     | 0.5-1s one-shot  |
| `badge-unlock.mp3`      | Screen 24 — Boundary Setter badge earned              | 1-2s one-shot    |
| `transition.mp3`        | Act transitions (Screens 19, 23, 26)                  | 0.5-1s one-shot  |
| `ending.mp3`            | On any of the 5 ending screens                        | 2-4s one-shot    |

## HOOK POINTS IN CODE

Each of these is triggered from `src/js/utils/audio.js` via
`HAC.Audio.play('trigger-name')`. Grep for `HAC.Audio.play(` to see every
call site — the triggers are named identically to the files above minus
the `.mp3` extension.

## FORMAT NOTES

- MP3 is the safest cross-browser format. Modern browsers also support
  OGG and WAV; the loader tries `.mp3` first.
- Ambient loop should be well-mastered for looping (no click at seam) —
  a small crossfade at the loop point is recommended.
- All effect files should be normalized to roughly the same peak so no
  single trigger feels dramatically louder than the others.

## NOT PROVIDED / WHY

The scope here (voice-over per character, custom mastered ambient bed,
notification suite matched to a coherent audio identity) is genuinely
a sound designer's job over multiple sessions, not something the build
process produced. The named-slot approach means real assets can drop in
without touching a line of JavaScript or CSS.

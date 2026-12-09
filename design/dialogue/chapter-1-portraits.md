# Chapter 1 dialogue portraits

The field and scripted battle dialogue boxes share the same portrait resolver. Each approved PNG is stored unchanged in `assets/dialogue/<actor>/<expression>.png`. The original manifests, source illustrations and frame references are under `assets/source-art/chapter-1-dialogue/`, outside runtime loading. The supplied PNGs have baked-in frames and opaque backgrounds. The display fits them proportionally and hides uniform outer padding on Halo, Angel and corrupted Gaunt through CSS. Whiskerpaw's native crops remain proportionally wider. Some antler tips are already clipped in the supplied Buck source.

| Actor ID | Expressions | Default |
|---|---|---|
| `lyra` | annoyed, confused, determined, excited, happy, mischievous, neutral, sad, surprised, worried | neutral |
| `halo` | concerned, determined, excited, happy, neutral, sleepy, surprised, worried | neutral |
| `angel` | concerned, determined, excited, happy, neutral, sleepy, surprised, worried | neutral |
| `gaunt_corrupted` | defensive, frantic, pained | defensive |
| `gaunt_purified` | confused, neutral, remorseful, somber | neutral |
| `elder` | amused, concerned_serious, neutral, surprised, thoughtful, warm_proud | neutral |
| `father` | neutral, playful, serious_firm, surprised_curious, warm_proud, worried | neutral |
| `mother` | delighted, neutral, serious_firm, surprised_curious, warm_proud, worried_sad | neutral |
| `buck` | concerned_serious, focused_determined, friendly_amused, neutral, proud_approving, surprised | neutral |

## Authoring and display

In [Willowbrook](../../src/data/willowbrook-dialogue.js), [the cave](../../src/data/chapter-finale.js), and [the return to town](../../src/data/chapter-homecoming.js), the expression sits beside its line. Use `speak(actor, text, expression, effect)` for an expression change and `[actor, text]` for the character's default. Pages retain their existing actor, text and staging cue in the first three tuple fields. The fourth field carries optional presentation metadata. A missing or unrecognized expression uses that actor's baseline. The UI also tries that baseline if the specified file fails to decode.

Standalone narration and minor speakers use the full text width. An explicitly depicted, nonverbal action can name a portrait actor in `narrate(text, effect, {character, expression})`. The page stays italic and has no speaker label. Narration describing actions by several characters can use the whole text width. The images are decorative for screen readers, with accessible speaker names and narrative text delivered through the existing live regions. Scene image decoding starts as a scene opens, with the opening and rescue portraits warmed ahead of their first pages. A pending image reserves its slot and cannot overwrite the portrait on a later page.

## Chapter 1 assignments

| Character | Expression choices |
|---|---|
| Lyra | Excited at the prospect of adventure and the discovery of Radiant Blade, worried during the captive's distress, determined when promising to help, and happy when reassuring or thanking friends. Dad's repeated nicknames get annoyed reactions. |
| Halo | Happy during introductions and shared wibbles, worried or concerned at the rescue request and in Gaunt's chamber, determined when helping with the blade, and sleepy before bedtime. |
| Angel | Happy in the silent response to Lyra's naming and when nestling beside Halo after the report. Captive dialogue before naming gives neither a portrait nor a name to the little Wibble. |
| Corrupted Gaunt | Defensive during confrontation, pained as the healing wears off, then frantic for the final warning before the wing attack. |
| Purified Gaunt | The approved portrait-bundle split gives confusion and apology separate pages without changing the words. The purification cue still begins on the first page, before the durable rescue flag changes. The explanation starts somber and becomes remorseful when Gaunt admits exploiting the captive's magic. His repeat conversation uses the same poses. |
| Whiskerpaw | Warm when welcoming and encouraging Lyra, amused in the quieter jokes, thoughtful when considering what happened, and serious when reports suggest a larger threat. The tutorial shifts from matter-of-fact instruction to warm approval when Lyra mentions Buck. |
| Dad | Warm when offering dinner, curious at the news of the rescue and playful around dinner and the recurring Hilo/Angle joke. Dinner substitutions retain the expression across the food rotation. |
| Mom | Warm in everyday conversation and encouragement, curious at new developments and delighted to see Lyra and Halo return. |
| Buck | Friendly amusement conveys his ease as a teacher. He is proud when Lyra shows growth and focused when passing on practical advice. His return conversation shifts from surprise at the third companion to pride in Lyra's teamwork. |

The seven revisions follow the [approved script](chapter-1.md). Whiskerpaw authorizes the journey after his farewell. Buck's staging cue remains the last page of his separate mandatory conversation. The gate clears and autosaves after that page advances. The repeat conversation after clearing omits the step-aside cue. The save format stays at version 1. The approved gate exchange and the approved wording of Lyra's earlier introduction of Halo to Buck are preserved verbatim.

## Verification

- `npm test` checks the approved script and both Buck homecoming branches, every bundled expression and image dimension, portrait fallbacks, speaker changes, narration, both Gaunt forms, the woodland gate and legacy saves.
- `npm run --silent simulate -- 1000 42 starting-resources` ran 60,000 trials across 60 scenarios. `node tools/simulate-december-6.mjs` ran 1,080 Chapter 1 journeys across nine scenarios using seed 42000 onward. Both complete result files match the outputs from the parent revision byte for byte.
- With the development server running, `python tools/check-dialogue-portraits.py` plays the normal Chapter 1 route and checks narrow landscape dialogue with Extra Large text, High Contrast, pointer input, touch and a simulated standard controller. Set `CHROMIUM` to a browser executable when needed and `PAW_QUEST_CAPTURE` to a screenshot output directory.

The continuous Chromium playtest started at New Game, followed the production route at seed 42002, won 33 encounters, and reached the Chapter 1 completion save. Narrow tests ran at 667 × 375 and 568 × 320. They exercised touch, simulated standard-controller navigation, Extra Large wrapping, High Contrast, choice focus, and scrolling with the Continue control in reach. The staged production and touch/captive suites also passed. Physical phone and controller checks remain for the next playtest.

## Rendered screenshots

| Scene | Captures |
|---|---|
| Family homecoming | [Mom](../screenshots/chapter-1-dialogue/mom.webp), [Dad](../screenshots/chapter-1-dialogue/dad.webp), [Lyra](../screenshots/chapter-1-dialogue/lyra-with-parents.webp) |
| Willowbrook | [Whiskerpaw](../screenshots/chapter-1-dialogue/whiskerpaw.webp), [Halo's wibble](../screenshots/chapter-1-dialogue/halo.webp), [Hazel](../screenshots/chapter-1-dialogue/portrait-free-minor-npc.webp), [standalone narration](../screenshots/chapter-1-dialogue/portrait-free-narration.webp) |
| Mandatory departure | [Lyra's promise](../screenshots/chapter-1-dialogue/lyra-and-buck.webp), [Buck's answer](../screenshots/chapter-1-dialogue/buck.webp) |
| Gaunt's chamber | [Corrupted Gaunt](../screenshots/chapter-1-dialogue/corrupted-gaunt.webp), [purified Gaunt](../screenshots/chapter-1-dialogue/purified-gaunt.webp), [apology](../screenshots/chapter-1-dialogue/gaunt-apology.webp), [Angel after the rescue](../screenshots/chapter-1-dialogue/rescued-angel.webp) |
| Mobile landscape | [667 × 375 choices](../screenshots/chapter-1-dialogue/landscape-choices.webp), [568 × 320 Extra Large choices](../screenshots/chapter-1-dialogue/small-landscape-choices.webp), [568 × 320 scrollable tutorial](../screenshots/chapter-1-dialogue/small-landscape-long-line.webp) |

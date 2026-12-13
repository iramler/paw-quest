# Chapter 1 battle suspension

## Player flow

Open **Settings → Suspend & Quit** during command selection. On a controller, use Menu / Options to open battle settings. On a touchscreen, use the Menu control or tap Settings. The confirmation starts on **Keep Battling**. Pending commands, target selection, combo warnings, round review, and the interactive Radiant Blade awakening choice can all be suspended. During the entrance, action playback, scripted dialogue, and results, wait for the next command or continue into exploration.

The title screen shows **Resume Adventure** above the ordinary **Continue** and **Load** choices when a valid continuation is available. Resume returns directly to the saved command interface. A browser storage failure leaves the battle open or returns the player to the title with a retry message. If the record is unreadable, an ordinary save can still be loaded. Starting or loading another game leaves the suspended battle available. Suspending a different battle requires confirming the replacement. A successful resume uses the record once, and the player can suspend again from any later command boundary.

The visual comparison and battle sandbox previews remain separate. The normal Chapter 1 game and the production playtest mode have separate continuation records.

## Storage and handoff

| State | Durable storage |
| --- | --- |
| Exploration | Existing version 1 portable JSON envelope in three manual slots and a separate autosave. Manual saving and export leave healing, respawn checkpoint, and recovery usage untouched. |
| Suspended battle | One private, versioned IndexedDB record per game namespace. No entry in Save, Load, or portable JSON exports. |
| Resume | IndexedDB compare-and-delete in a single read/write transaction. The game mounts with input locked inside the transaction and enables input on commit. |
| Completed, fled, or lost battle | Existing production outcomes and autosave boundaries. The resumed battle's continuation has already been consumed before any new action. |

The suspend transaction validates the snapshot, checks that the record still matches the value shown at confirmation, then commits the write before returning to title. Resume checks the same value before mounting and deleting. A mount exception, failed deletion, or transaction abort keeps the record available. Two tabs cannot both claim the same record. Writes request strict durability where supported. Each suspension has a fresh record ID, even when the gameplay state matches an earlier suspension. The format version and checksum reject unsupported records and accidental corruption. A future incompatible rules, map, or schema change must update the continuation version or supply a migration.

The battle payload carries the full authoritative rules state, RNG cursor, command phase, queued commands, pending decision, marked target, observations, and exploration snapshot. It retains combatant order, HP/MP, status durations, and every engine battle flag. Speed order is calculated at round commit with the saved RNG cursor, including ties. The renderer reconstructs the original encounter baseline for XP presentation and restores Gaunt’s current phase music. No entrance or completed round is replayed. The private decoder recognizes the encounter threshold reached on the step that started combat. Ordinary version 1 parsing retains the original exploration-only threshold validation.

Active playtime and chapter completion entries travel with the snapshot. Time away from the adventure, including time at the title screen and time spent before the browser restarts, stays outside the active clock.

## Interruption recovery

Rolling automatic battle recovery is deferred. The current resolver computes a round before presentation, but the related field progression is committed at later boundaries. In particular, Gaunt’s resolved victory grants battle XP, the purification scene follows the result screen, and Angel joins when that field scene finishes. Defeat can autosave the recovered checkpoint before its presentation flag is recorded. A rolling battle record beside the existing autosave would need a journal that ties those transitions to an idempotent field commit. Saving only at the next command could restore the previous round after it had been committed, enabling rerolls. The explicit design has no reusable combat checkpoint during active play.

Closing a tab or browser after **Suspend & Quit** leaves the record available in the same browser profile and origin. Closing after a successful resume, or during a battle the player has yet to suspend, falls back to the existing ordinary saves. Clearing site data or changing profiles removes access to the continuation. The local save and resume transactions work offline once the game has loaded. Opening a fresh hosted page offline still depends on the browser having the game assets available.

## Verification

Run the Node suite with `npm test`. With `npm run dev` running, use `python tools/check-battle-suspension.py` for Chromium confirmation, browser process restart with a persistent profile, settings and target focus, offline storage, an injected quota failure, an aborted resume, stale tabs, independent ordinary saves, repeated suspension, flee, corrupt records, and touch/controller input. Set `PAW_QUEST_SUSPEND_CONTINUOUS=1` for the seeded production route with suspension through Gaunt and Chapter 1 completion. The existing production and touch/captive checks are in [Development](../DEVELOPMENT.md).

| Seeded simulation | Coverage | Comparison with main |
| --- | --- | --- |
| `npm run --silent simulate -- 1000 42 starting-resources` | 60,000 trials across 60 combat scenarios | Identical output |
| `node tools/simulate-december-6.mjs` | 1,080 Chapter 1 journeys across nine scenarios, starting at seed 42000 | Identical output |

Both outputs are JSON. Their SHA-256 checksums are `d4208910fa6fe1a8ca86458e230b5d1c05a01d1f155411e068ed90cd5b1b8fa7` for combat and `eb54c239713eb6a9814a4fbfcee484d3c93926074be01a83692bcffffcaa43f0` for the route.

The 214-test Node suite passed. Chromium verified the focused production checks, the existing staged production and touch/captive suites, and the continuous seed 42002 Chapter 1 route. The suspension run made five handoffs, including Gaunt’s frantic phase and the Awakening choice, and completed all 33 encounters with the same final party XP and resources.

### Rendered interface

- [Desktop confirmation with Keep Battling focused](screenshots/battle-suspension/desktop-confirmation.webp)
- [Title screen after a browser restart](screenshots/battle-suspension/title-after-browser-restart.webp)
- [Resumed target selection](screenshots/battle-suspension/desktop-restored-target.webp)
- [568 × 320 landscape touch with High Contrast and Extra Large text](screenshots/battle-suspension/mobile-high-contrast-confirmation.webp)
- [Resumed Gaunt encounter with controller simulation](screenshots/battle-suspension/gaunt-restored-controller.webp)

### Physical-device acceptance

Before Christmas release selection, verify Android Chrome and iOS Safari in landscape, including closing and reopening the browser, switching apps, and device sleep with a stored suspension. Try the confirmation and target focus with touch and a physical standard-mapped controller. Emulated input and desktop process restart cover the test suite. Physical storage retention and device sleep behavior still need hands-on verification.

## Redesigned Chapter 1 completion

The victory over Gaunt and the later bedtime conclusion remain distinct save boundaries. At bedtime the ordinary autosave and playtime ledger record the settled completed state. Saving from the illustrated ending uses the existing manual slots, overwrite confirmation and portable format. Continue, Load and imported completed saves resume exploration. A title replay leaves ordinary slots and the private battle continuation unchanged. [Completion flow and compatibility](chapter-1-narrative-playtime.md#illustrated-completion-and-saved-exploration)

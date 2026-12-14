# Playthrough 3 remediation, Phase 4

Built on main at `505a1348d74e32d9976696e6bc01a2af3b4e137b`, including merged PR #117. The new behavior applies to redesigned Chapter 1. [Progress log](playthrough3-remediation-phase4-progress.md) · [Playthrough observations](playthrough3-testing-log.md#phase-4-continuation)

## Exploration

| Observation | Change and evidence |
| --- | --- |
| PT3-076 | The Northern Crossroads sign now sits on the southwest shoulder at (11, 9), with the four approaches connected through the junction. The sign remains solid and readable from adjacent trail. [Crossroads](playthrough3-phase4-evidence/crossroads.jpg) |
| PT3-108 | The Sun-warmed Rock moved from (33, 20) to the grass at (28, 19), beside the start of the diagonal trail. It is accessible from (28, 20). The scene follows the same landmark ID to the new location and the nearby berry bush is unchanged. [Rock](playthrough3-phase4-evidence/sun-warmed-rock.jpg) |
| PT3-102 | Two berry bushes flank the Gathering Grounds approach to Hidden Hollow. They use the existing harvest rules. [Approach](playthrough3-phase4-evidence/hollow-berries.jpg) |
| PT3-112 | The ten tiles of the longer southwest deck are water again. The shorter east span and all six exits remain connected to the map’s trail network. The nearby southwest bush remains reachable via the southern trail. [Remaining span](playthrough3-phase4-evidence/remaining-bridge.jpg) · [Old save on the retired span](playthrough3-phase4-evidence/retired-bridge.jpg) |
| PT3-120 | The upper Foothills sign outside the cave now reads “No unannounced visitors.” with Gaunt’s signature. [Sign](playthrough3-phase4-evidence/gaunt-sign.jpg) |
| PT3-083 | The compass remains visible in ordinary conversation, signs and inspections. Battles, menus and cinematic transitions keep it hidden. Show Compass still controls it. [Compass during dialogue](playthrough3-phase4-evidence/crossroads.jpg) |
| PT3-088, PT3-089, PT3-110 | Beavers turn and take short steps toward their work areas. Camp residents have staggered routines, including Henry facing his table. The routines keep each resident inside their reserved collision tile so lanes and dialogue anchors remain available. Conversation pauses the routine, and reduced motion omits the work steps. [Workshop](playthrough3-phase4-evidence/beaver-workshop.jpg) · [Camp](playthrough3-phase4-evidence/ranger-camp.jpg) |

## Combat interface

| Observation | Change and evidence |
| --- | --- |
| PT3-090 | Ability Learned cards keep the portrait, title, ability name and description. The dedicated character-name line was removed and the description uses the space. [Ability Learned](playthrough3-phase4-evidence/ability-learned.jpg) |
| PT3-099–PT3-101 | Break Free displays for the existing Wait action. Its launch and resolution narration use the battle snapshots, and a longer visual beat leaves time to read the result. Tangled Vines names newly bound targets, and active Entanglement has a visible text label. Duration, eligibility, probabilities and RNG are unchanged. [Break Free](playthrough3-phase4-evidence/break-free.jpg) |
| PT3-138 | Unavailable Flee is gray with the existing disabled behavior. [Mandatory encounter](playthrough3-phase4-evidence/break-free.jpg) |
| PT3-143 | Ordinary enemy ability announcements show the enemy and ability name. Scripted warnings and the acknowledgment modes retain their behavior. [Announcement](playthrough3-phase4-evidence/enemy-announcement.jpg) |
| PT3-149 | The initial Radiant Blade selection says Combo Ability and retains the Lyra + Halo heading and 0 MP. [Awakening](playthrough3-phase4-evidence/radiant-blade.jpg) |

## Save compatibility and verification

Version 1 saves retain their format. Old positions on the removed deck migrate to the nearer connected bank. Existing saves occupying the moved sign, relocated rock or new bushes move to a legal adjacent approach. A suspended encounter on a displaced tile can resume from the repaired position with its existing command and RNG state. Tests exercised every removed deck tile, verified nearby berry and exit access, and compared progression data on reload. No live player save was used.

**Automated.** All 340 tests passed. Eight Phase 4 regressions cover sign and rock interactions, route and save repair, entanglement presentation at impact, resident pause and collision anchors, compass visibility, Level 7 rescue progression, and suspended battle relocation.

**Chromium.** Loaded the repository’s pre-PR #114 Northern Crossroads and completed Chapter 1 saves, an older save staged on the retired bridge, and representative Gathering Grounds, Deep Woodland, Gaunt’s cave, and Level 7 post-purification and completion states. Continued a legacy Willowbrook save. Used keyboard for the crossroads, mouse for dialogue and battle controls, emulated controller for the rock and Break Free, and emulated phone touch for the Hidden Hollow berries. Played seeded production battle states for both Break Free narration beats, the mandatory Flee control, Radiant Blade, Tangled Vines and the level-up card.

**Outstanding.** Physical controllers and phones, the creator’s live save, and subjective review of the small work routines and narration pacing are open. The [testing log](playthrough3-testing-log.md#phase-4-continuation) lists the deferred artwork, cinematic, character, input and mechanics work.

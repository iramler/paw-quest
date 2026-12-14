# Playthrough 3 combat audit

## PT3-033 · Critical hits

Player and enemy damage use the same resolver in `src/engine/party-battle.js` and `src/engine/calculations.js`. Each eligible damage component draws first for 90–110% variance and then for one 5% critical chance. Critical damage uses 2× before rounding and the minimum of one damage. Easy, Normal and Hard all use the same critical configuration. The captured Angel is critical-immune, so that target consumes the variance draw only.

A basic attack applies one damage component to one target. Lyra’s basic attack shows two sword contacts, but both are presentation for one engine impact. A single-target damaging ability uses the same roll with its own damage multiplier. An area ability rolls separately for each target, and healing or status abilities without damage have no critical roll. Radiant Blade has one component per participant, so with two eligible components its chance of at least one critical is 9.75%. The engine logs the count and presents the joint impact once.

Encounter selection and battle resolution use separate seeded Mulberry32 streams. The battle seed comes from an encounter RNG draw, and turn ordering, AI, damage variance and criticals consume the battle stream. Battle suspension persists its state. Playback, text and sound effects consume the recorded outcome and perform no combat RNG draws.

The full seeded resolver simulation in `tools/audit-playthrough3-combat.mjs` used 12,000 repeated rounds per enemy profile and difficulty, alternating basic attacks and damaging abilities. Only actual damage components enter the denominator.

| Damage source | Easy | Normal | Hard |
| --- | ---: | ---: | ---: |
| Lyra basic | 596 / 12,000 (4.97%) | 570 / 12,000 (4.75%) | 553 / 12,000 (4.61%) |
| Halo basic | 571 / 12,000 (4.76%) | 600 / 12,000 (5.00%) | 629 / 12,000 (5.24%) |
| Enemy basic | 547 / 11,526 (4.75%) | 600 / 11,498 (5.22%) | 520 / 11,451 (4.54%) |
| Lyra Sweeping Slash, per hit target | 867 / 18,000 (4.82%) | 910 / 18,000 (5.06%) | 948 / 18,000 (5.27%) |
| Halo Holy Light | 620 / 12,000 (5.17%) | 621 / 12,000 (5.18%) | 580 / 12,000 (4.83%) |
| Enemy Reckless Charge | 2,378 / 48,000 (4.95%) | 2,392 / 48,000 (4.98%) | 2,467 / 48,000 (5.14%) |

No duplicate roll or difficulty discrepancy was found. A short fight can still contain several criticals, and a 2× enemy hit can KO an already injured Halo. The reported fight did not supply a complete sequence of eligible hits from which to calculate its exact tail probability. Preserve the 5% rates and 2× multiplier. Reconsider early enemy critical lethality only if a broader release playtest shows repeated difficulty spikes.

## PT3-023 · Buck practice recommendation

The normal introduction uses level-one Lyra and Halo. With the Heartstone, Lyra has 50 HP, 19 MP, 21 ATK, 19 DEF and 13 SPD. Halo has 40 HP, 25 MP, 15 ATK, 15 DEF and 14 SPD. Buck rolls a target uniformly among conscious party members and uses basic attacks only. Both heroes usually act before his 8 SPD.

| Buck | HP | MP | ATK | DEF | SPD | AI |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Current | 46 | 0 | 17 | 12 | 8 | Basic attacks |
| Recommended for approval | 168 | 0 | 19 | 13 | 8 | Basic attacks |

At present, a noncritical incoming hit typically costs Lyra 7–8 HP or Halo 9–10 HP. In the candidate it costs Lyra 9–10 HP or Halo 10–13 HP. Defend reduces those candidate ranges to 1 HP for Lyra or 4 HP for Halo. Halo’s Heal restores up to 20 HP to Lyra or 16 HP to Halo at level one for 3 MP. It consumes Halo’s turn, giving the player a real tradeoff between healing and damage. Criticals remain possible in both configurations.

The simulation uses the production encounter and turn resolvers, 1,000 starting seeds per configuration and policy, full battle-entry resources, and a Normal level-one party. The healing policy uses Halo’s Heal when the lowest-resource conscious ally is under 73% HP and Halo has the MP. The combined policy also has Lyra demonstrate Defend in round three and defend if hurt while Halo can heal.

| Build and policy | Rounds, 10th / median / 90th | Wins out of 1,000 | Mean Halo heals |
| --- | --- | ---: | ---: |
| Current, basic attacks | 2 / 2 / 2 | 1,000 | 0 |
| Current, heal when hurt | 2 / 2 / 2 | 1,000 | 0.08 |
| Candidate, basic attacks | 7 / 8 / 9 | 924 | 0 |
| Candidate, heal when hurt | 9 / 10 / 10 | 999 | 5.99 |
| Candidate, heal and demonstrate Defend | 9 / 10 / 11 | 1,000 | 6.27 |

At level two the candidate takes a median of five rounds with basic attacks and six with the combined policy. The longer fight targets the intended first visit. Both-Defend runs provide a demonstration of damage mitigation and eventually lose without dealing damage. Players can choose End Practice at any time. Current practice isolates resources and RNG from exploration, grants no XP or items, and returns to Buck’s farewell on victory, defeat or early termination. Retain the existing safe exits. The suggested statistics are simulation inputs for review. Production Buck still uses his current stats.

Run `node tools/audit-playthrough3-combat.mjs` for both simulations and `node --test tests/playthrough3-combat.test.js` for the regression checks.

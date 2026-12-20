# Chapter 2 — working narrative plan (2026-12-20)

Status: brainstorming, not finalized canon or implementation authorization. Use numbered chapters, no subtitles. This dated addendum supersedes conflicting earlier brainstorming, not established game canon.

## Timeline and opening
- Chapter 1 takes place in spring. Chapter 2 may open the following morning with Lyra visiting Elder Whiskerpaw to discuss Gaunt, Angel, corruption and Radiant Blade. Keep Lyra visibly central to the overall story.
- Jump forward to summer (roughly a season; exact duration open). Consider a short in-engine training montage: Lyra practicing with Buck, Halo and Angel developing abilities, joint Radiant Blade practice, study with Whiskerpaw, friendship and seasonal changes. Preserve earned XP; any training-related ability unlocks remain optional.
- Show beavers building during the interval. Bridges, crossings, repaired paths, workshop expansion and community improvements are candidates, not commitments. Construction can explain new routes and shortcuts; revisit familiar areas with updated NPC dialogue and visible forest recovery. Intercut construction and training if useful.
- Use existing game graphics and cinematic infrastructure, with fades, scripted movement, music, dialogue, optional camera effects and a Chapter 2 title card. Consider skippability on replay. Exact staging and duration open.

## Playable Gargle prologue
- After the Lyra opening/time jump, temporarily control Gargle, an experienced, initially selfish adventurer. Explore a compact chamber/ruins area, fight ordinary monsters and optionally inspect objects, inscriptions or murals that seed the broader story.
- Discover a deeper sealed chamber; attempting entry may trigger a trap or first guardian. Player-controlled battle with scripted phases and eventual retreat, not an arbitrary punishment for poor play. Establish why Gargle needs complementary assistance. A fully scripted battle remains a fallback; playable prologue is preferred. Rough duration 5–15 minutes, not fixed.
- Gargle may begin hearing subtle corruption whispers. His selfishness predates corruption; it amplifies existing desires rather than absolving his choices. His original goal (wealth, power, recognition, artifact, knowledge) is undecided.

## C2 P1 — Tibbons
- Tibbons is the principal playable character of Part 1; Gargle drives the narrative. Introduce Tibbons independently and establish his background, motivation, personality and complementary combat role (all still open).
- Gargle recruits Tibbons; their partnership can initially be genuine but transactional. Return to the site and defeat the first guardian together, demonstrating why Gargle needed help.
- Deeper inside, encounter a second guardian or defensive mechanism. Gargle selfishly abandons or betrays Tibbons to pursue his objective, potentially encouraged by escalating whispers. Opportunistic betrayal is a candidate, not necessarily premeditated.
- Tibbons remains trapped. Consider a brief playable survival/retreat sequence into a protected area to establish his resourcefulness and explain how he survives and cannot escape. End Part 1 on this cliffhanger.

## C2 P2 — Lyra
- Return to Lyra, Halo and Angel with an independent reason to investigate the area; avoid coincidence. Parts 1 and 2 may overlap chronologically.
- Lyra eventually finds/rescues Tibbons and their parties join. Pursue the consequences of Gargle's actions. Gargle's corruption may escalate; purification, redemption, escape or continued corruption remain open. Cozy/kids RPG tone; avoid assuming Gargle must be killed. Seek player feedback as appropriate.

## Location and mythology
- IMPORTANT revision: do not assume the Chapter 2 dungeon is the Flying Wibble Shrine. Reserve that shrine as a candidate for Silkena's Wibble rescue mission in Chapter 3. Chapter 2 location is TBD: ancient ruins, sealed vault, mine, temple, research sanctuary or prison are possibilities. Guardians might be containing something rather than protecting treasure.
- Chapter 1 demonstrates corruption of Gaunt; Chapter 2 may explore psychological temptation; Chapter 3 may explore Wibble history and corruption; Chapter 4/Spruce guardian revelations remain speculative.
- Establish objective historical truth, each character's knowledge/beliefs, and player knowledge separately before finalizing scripts. Resolve Gargle's goal, source of knowledge, seal purpose, guardian logic, corruption origins/rules, Radiant Blade and Wibble connections, why Lyra investigates, and survival/timing of Tibbons. Halo and Angel are nonverbal. Do not create retroactive contradictions.
- Thematic contrast: Lyra grows through patience, friendship and training; Gargle seeks personal gain or shortcuts. Cooperation wins the first encounter; lack of loyalty undermines the partnership. Corruption whispers may be presented through subtle audio/text without identifying the speaker early.

## Progression and technical dependencies (separate XP workstream)
- Audit existing V2 XP implementation before changes. Prefer persistent individual character XP/levels and abilities across protagonist switches, active party changes and convergence. Preserve Chapter 1 balance and existing saves; do not alter released Christmas edition for this work.
- Tibbons should naturally reach approximately level 6–7 if practical, not be forced to match Lyra/Halo. Carry earned XP forward; minimum recruitment protection is a proposal (e.g. level 6 or Lyra minus one), not approved formula. Suggested starting levels Gargle 8/Tibbons 3 are illustrative only.
- Full encounter XP per eligible active character rather than splitting is proposed; respect separately agreed XP rules (Buck sparring never awards XP; boss XP includes KO participants; regular KO treatment and other details belong to XP audit). Keep global cap flexible.
- Support persistent roster, protagonist switching, save migration/versioning, perspective tracking, scripted battles/retreat and cinematic sequences. Preserve Lyra/Halo/Angel progression during other perspectives. Verify actual engine architecture before implementation.

## Open decisions
Gargle's motivation and final fate; Tibbons' identity and combat abilities; dungeon location and deeper chamber contents; guardian mechanics; corruption mythology and whisper timing; Lyra's independent motivation; exact seasonal art and beaver projects; montage timing; progression and recruitment rules. No gameplay changes authorized by this document.

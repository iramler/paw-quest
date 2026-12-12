# Gaunt's Cave — approved Chapter 1 redesign (December 11, 2026)

Design only. Draft 2 is approved; use [the technical blueprint](gaunts_cave_design_draft2.json). Phase 4 must extend the redesigned edition from merged Phase 3 (PR #101), preserving the original Willowbrook edition. No chapter subtitles. This archive does not authorize production changes.

## Geography and gameplay

34 × 32 tiles, single playable elevation; decorative ledges only. Southern entrance from Rocky Foothills, central Inner Cavern, western Recovery Spring and eastern Shrine Alcove both branching directly from Inner Cavern, then Final Approach and northern Gaunt's Chamber. Both branches are optional and accessible before Angel's cry. The spring should be naturally discoverable, not mandatory. Entire cave accessible after purification. No regular encounters in any cave zone before or after purification; no treasure chests or permanent stat upgrades. Gaunt is the only combat encounter; preserve the existing complete boss sequence and rewards. Do not rebalance outdoor encounters yet; direct-route parties may reach the cave at level 4, typical exploratory parties at level 5. Rerun progression simulations after implementation.

Gaunt is solitary and reserved, not malicious or particularly sociable. His cave is a modest private dwelling, not a communal space. Natural organic rock geometry, practical food storage, resting ledges, personal belongings and disorder. No guest furnishings. Purification does not repair physical damage or change Gaunt's personality. Follow the existing ancient-shrine.md limits: Radiant Blade purifies Gaunt and weakens surrounding corruption, does not destroy the network or remove all regional shadows. Cave zones other than the shrine regain natural presentation; avoid claims of complete regional restoration.

## Music

All variants of Secrets of the Deep, use approved recordings and smooth zone crossfades.

| Zone | Before | After |
| --- | --- | --- |
| Entrance Cavern | Light | Original |
| Inner Cavern | Light | Original |
| Shrine Alcove | High | Light |
| Recovery Spring | Original | Original |
| Final Approach | Light | Original |
| Gaunt's Chamber | Medium | Original |

Spring is immune to corruption in both visual and musical presentation. Shrine retains faint visible glow and residual unease. Do not identify the source or mechanism definitively.

## Entrance Cavern

Small natural cavern, dim daylight from entrance, minor belongings, faint violet traces. Mandatory one-time entry scene:
- Lyra: This must be where Gaunt lives.
- *Halo moves closer to Lyra.*
- Halo: Wibble...
- Lyra: You feel it too, don't you? Something isn't right here.
- *Lyra looks deeper into the cave.*
- Lyra: Stay close. We'll find out what's going on.

After purification natural appearance, belongings remain, no mandatory return dialogue.

## Inner Cavern

Gaunt's main living space: worn resting ledge, stored food and possessions, overturned containers, scattered belongings, more visible corruption than entrance. Optional living-area interaction:
- *Lyra examines Gaunt's scattered belongings.*
- Lyra: I can see why Robert was so worried about Gaunt.
- *Halo looks around uneasily.*
- Lyra: I wonder how long he's been like this...
- *Halo moves closer to Lyra.*
- Lyra: Come on. Let's find him.

After purification optional interaction:
- Lyra: Robert will be relieved to hear that Gaunt is himself again.

Physical disorder remains. Both optional branches leave this area; shrine passage visually distinct with violet light.

## Shrine Alcove

Ancient weathered stone shrine, embedded crystal, faded carvings, concentrated corruption and pulsing violet glow. No treasure, activation, destruction, healing, XP or journal objective. Optional entry, one-time pre-purification scene from December 11:
- *Halo suddenly stops moving.*
- Lyra: Halo? What's wrong?
- Halo: Wibble...
- *Halo moves behind Lyra.*
- Lyra: What is that thing?
- *Lyra studies the strange shrine. Its crystal pulses with an unnatural light.*
- Lyra: Whatever it is, I don't like it either.
- *Halo stays close to Lyra.*
- Lyra: We'd better find Gaunt.

Repeat examination proposal:
- Lyra: There's something strange about this crystal. I don't think we should touch it.

Revisit after purification (if seen before), revised December 11:
- *Lyra examines the shrine.*
- Lyra: Look, Halo! It's not glowing nearly as brightly anymore.
- *Halo watches the crystal cautiously.*
- Lyra: You still don't like it, do you?
- Halo: Wibble...
- Lyra: I guess we'd better leave it alone.

Reconcile these newer entry/revisit scenes with the already approved inspect variants in [ancient-shrine.md](ancient-shrine.md); preserve the first-ever post-purification inspection branch and Angel's conditional nervous reaction from that document. Do not replay redundant dialogue on the same visit. Lyra must not directly name or explain corruption. Exact sequencing of the older inspection and newer entry scene is an outstanding integration detail, not permission to replace approved text silently.

Track pre- and post-purification observations independently, committed at stable scene completion. Only both observations unlock the following optional Gaunt conversation; first-time post-purification visits do not unlock it. No journal prompt or material reward.

- Lyra: Gaunt, there's a strange stone thing in your cave. It was glowing much brighter when we first came here.
- Gaunt: That old thing? It was here when I first made this cave my home. Never paid much attention to it.
- Lyra: Has it always glowed like that?
- Gaunt: No. It started glowing a while back. Around the same time I began feeling different.
- *Gaunt lowers his head.*
- Gaunt: I remember what I did. I just don't understand why I did those things.
- Lyra: It's still glowing a little, but not nearly as brightly.
- Gaunt: Hmph. I think I'll keep my distance from it.

Gaunt remembers his actions, is repentant, and does not understand why he acted that way. Corruption influences judgment and behavior; purification does not erase memories. Keep optional conversation available afterward.

## Recovery Spring

Clear softly illuminated water, natural rock and moss, peaceful sanctuary. Short branch from Inner Cavern before cry. Existing difficulty-dependent recovery and checkpoint rules; no changes after purification. One-time entry scene independent of actually using spring:
- *Halo floats toward the spring, visibly relaxing.*
- Lyra: You seem much happier here, Halo.
- Halo: Wibble!
- *Lyra approaches the water.*
- Lyra: It's nice to find somewhere peaceful in this cave. Let's rest for a little while.

## Final Approach

Short narrowing irregular passage, more visible violet traces and dimmer lighting, Light music. Mandatory one-time cry scene across full passage width:
- *Halo suddenly stops and looks toward the passage ahead.*
- Halo: Wibble?
- *Halo moves forward, then turns back toward Lyra.*
- Lyra: What is it, Halo?
- *A faint, distressed wibble echoes from deeper within the cave.*
- Lyra: Wait... is there another one of you in there?
- Halo: Wibble! Wibble!
- *Halo anxiously moves toward the chamber.*
- Lyra: I'm coming. Stay close!

Return control after dialogue; player can retreat to spring. No mandatory return scene after purification. Reconcile with existing boss introduction.

## Gaunt's Chamber

Large irregular cavern, raised decorative resting ledge, Angel distressed near Gaunt, prominent violet effects, no shrine or magical crystals. Full-width automatic chamber-entry confrontation, scripted movement, existing approved dialogue and automatic battle. Preserve Angel's healing of Gaunt, need to keep Angel alive, Radiant Blade unlock, purification, existing post-battle sequence and any established subsequent battle mechanics. After purification disable automatic confrontation permanently; subsequent Gaunt conversations require deliberate interaction. Gaunt remains an NPC. Natural stone and warmer lighting return. Original music.

Angel joins the existing playable party, not a new noncombat follower system. Preserve approved runtime companion rules, party stats, commands, leveling, save behavior, return to Whiskerpaw, parents, deliberate bed completion and continued exploration with Angel; verify canonical production rules rather than rebuilding from summaries. Wibbles are non-gendered.

## Implementation constraints

Use shared proximity events, legal scripted movement, save locks, reduced-motion and edition-specific save namespaces. Markers are anchors, not single-tile mandatory triggers. Full-width cry cross-section y=13 x=17..19; boss cross-section y=10 x=17..21 (zero-based). Validate trigger coverage, old save migration from replaced cave maps, companion staging, recovery, audio looping/crossfades, both directions of foothills connection, post-rescue revisit and all relevant dialogue conditions. Exact visuals and camera staging require in-game review. No changes to public release, boss balance or broader chapter progression authorized by this design archive.

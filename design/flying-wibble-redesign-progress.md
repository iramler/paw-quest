# Flying Wibble redesign progress

- Baseline main: `90677dce3bc9711280075ecc741f7f2fa27ca5fe` (merged PR #120).
- Branch: `implementation/flying-wibble-redesign`.

| Milestone | Status |
| --- | --- |
| Repository audit and asset validation | Complete |
| Approved dialogue, overworld, battle and interface files | Complete |
| Angel narrative integration | Complete |
| Automated and browser regression checks | Complete |
| Implementation report and browser evidence | Complete |

All 206 entries in the attached `flying_wibbles_assets.zip` passed size, SHA-256 and declared image-dimension checks. The archive SHA-256 is `1695f92ff471f391f8a2aaa179fd654a97ec5e480bd5648ce8e4de01b02b4d70`. Reviewed its README and production and QC reports, plus the Phase 6 report and browser evidence. The exhausted-to-recovering seam is pixel-identical.

The live portraits and standard sheets retain their existing paths, so older saves, neutral portrait fallback and the shared combat and field renderers resolve the new artwork. Small transparent menu/HUD icons use the approved down-facing first frame cropped to its central 64×64 region. Angel has independent metadata for both sheets. The asset directories contain the original processed atlases and portraits, with no source masters, previews or booklet art. The third attack frame is already left-facing, matching the party’s position on the right.

## Runtime integration

Angel’s Chapter 1 presentation follows the battle’s resolved MP and HP, the existing Forced Healing action window, and the existing field cues for Heal and recovery. Exhaustion holds through purification and the Heal effect. The field resumes with the identical recovery opening frame, then uses the restored loop through the naming and celebration. Classic Willowbrook retains its original rescue flow and uses the new captivity and exhaustion art until recruitment.

## Verification

All 352 tests passed and all 60 seeded balance simulations ran. Chromium covered the Phase 6 test saves, the rescue on desktop and landscape touch, a separate knockout, normal-speed regular combat, all four overworld directions, post-rescue reloads and restoration of a suspended battle. The [implementation report](flying-wibble-redesign-report.md) records the verification and remaining artwork. [Browser evidence](flying-wibble-redesign-evidence/README.md)

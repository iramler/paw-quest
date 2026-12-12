# Chapter 1 visual audit

Audit baseline: `main` at `2f3341e` (merged PR #105). This documentation branch assesses the redesigned `/chapter1/` and uses `/willowbrook/` to identify shared artwork and renderer paths. Phase 3B changes require separate approval.

## Progress

- [x] Confirm baseline and establish audit branch.
- [x] Read Mode D production, redesign phases, Phase 1–2 remediation, and approved asset references.
- [x] Inventory environment families and placements, and capture the production browser renderer.
- [x] Measure and compare 57 dialogue portraits, 21 directional sheets, six fixed poses, nine monster references, and interior furniture.
- [ ] Prioritize replacement specifications and Phase 3B sequencing.
- [ ] Verify audit scope, captures and automated tests.

Resume by reading this file and checking branch history. Keep pending verification explicit and put all audit changes under this directory.

## Completed evidence

- [Portrait audit](portrait-audit.md) and [57-file register](portrait-inventory.csv).
- [Overworld sprite audit](sprite-audit.md) and [per-frame register](sprite-inventory.csv).
- [Interior furniture audit](interior-scale-audit.md) and [measured bounds](interior-furniture.csv).

- [Environment inventory](environment-inventory.csv), [placement register](environment-placements.csv), and [regional audit](regional-audit.md).
- [Visual direction](visual-direction.md) and [detailed playtest findings](playtest-findings.md).
- [Capture log](captures/capture-log.json) records 49 verified browser images including normal Chapter 1 and an original-edition smoke view.

Baseline automated tests passed all 301 cases. Final technical recommendations, the replacement manifest, approval gates and scope validation are pending.

# Chapter 1 visual audit

Audit baseline: `main` at `2f3341e` (merged PR #105). This documentation branch assesses the redesigned `/chapter1/` and uses `/willowbrook/` to identify shared artwork and renderer paths. Phase 3B changes require separate approval.

## Progress

- [x] Confirm baseline and establish audit branch.
- [x] Read Mode D production, redesign phases, Phase 1–2 remediation, and approved asset references.
- [ ] Inventory the environments and capture the production browser renderer.
- [x] Measure and compare 57 dialogue portraits, 21 directional sheets, six fixed poses, nine monster references, and interior furniture.
- [ ] Prioritize replacement specifications and Phase 3B sequencing.
- [ ] Verify audit scope, captures and automated tests.

Resume by reading this file and checking branch history. Keep pending verification explicit and put all audit changes under this directory.

## Completed evidence

- [Portrait audit](portrait-audit.md) and [57-file register](portrait-inventory.csv).
- [Overworld sprite audit](sprite-audit.md) and [per-frame register](sprite-inventory.csv).
- [Interior furniture audit](interior-scale-audit.md) and [measured bounds](interior-furniture.csv).

Baseline automated tests passed all 301 cases. Browser captures, environmental inventory, and final source-only diff validation are pending.

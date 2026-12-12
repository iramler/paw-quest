# Approved Chapter 1 monster artwork

This is the repository copy of `paw_quest_chapter1_monsters_approved_complete.zip`, supplied for the December 11, 2026 refresh. The supplied ZIP’s SHA-256 was `6909699dc66bb417bf31649b4790b2865c08c041f00227262b6ce1092c797a65`. The original source illustrations, [manifest](manifest.json), [integration instructions](integration-instructions.md) and production files are preserved byte for byte. The manifest’s `sprites/` paths describe the ZIP. The nine extracted production PNGs live under [`assets/trail/chapter1/`](../../../../assets/trail/chapter1/).

The [approved replacement policy at `72109f4`](https://github.com/iramler/paw-quest/blob/72109f435e6effd5b91a000c89fe4366a9d3ca08/design/woodland-redesign/monster-replacement-policy.md) established the replacement of the woodland animal placeholders and the preservation of their mechanics. The approved bundle supplies the final identities, art, source mapping and heights.

| Original source | Dimensions | Runtime files |
|---|---:|---|
| [approved_blob_pair.png](sources/approved_blob_pair.png) | 1774 × 887 | `green_blob.png`, `amber_blob.png` |
| [beetles_approved.png](sources/beetles_approved.png) | 1774 × 887 | `cave_beetle.png`, `iron_beetle.png` |
| [brambles_approved.png](sources/brambles_approved.png) | 1774 × 887 | `green_bramble.png`, `autumn_bramble.png` |
| [buzzbloom.png](sources/buzzbloom.png) | 1312 × 1199 | `buzzbloom.png` |
| [sporeling.png](sources/sporeling.png) | 1363 × 1154 | `sporeling.png` |
| [stumpcrusher.png](sources/stumpcrusher.png) | 1254 × 1254 | `stumpcrusher.png` |

Future Work sessions can fetch this directory and `assets/trail/chapter1/` from the implementation commit or from `main` after approval and merge. Verify the six source illustrations and preserved handoff files with `sha256sum -c SHA256SUMS` in this directory. The original manifest records the runtime hashes, alpha bounds, and relative heights. From the repository root, `python3 tools/render-chapter1-bestiary.py` checks both locations and renders the comparison. See the [implementation report](../../../chapter1-monster-refresh-implementation.md).

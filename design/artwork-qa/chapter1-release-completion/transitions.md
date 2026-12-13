# Functional trail transitions

The redesigned maps have **14 reciprocal inter-map connections**, with **43 departure tiles** across both directions. The release pass expands seven directional approaches across five connections, adding **13 activators**. The five internal cave passages remain on one map. [Live inventory and verifier](../../../tools/chapter1-transition-inventory.mjs) · [Batch 2 visual baseline](../phase3b-batch2/transitions.md)

| Connection | Direction | Active departure tiles → arrival | Arrival facing |
|---|---|---|---|
| T1 | Willowbrook → Woodland Entrance | (46, 14) → (1, 17), **(46, 15) → (1, 18)** | East |
| T1 | Woodland Entrance → Willowbrook | (0, 17) and **(0, 16)** → (45, 14), **(0, 18) → (45, 15)** | West |
| T2 | Woodland Entrance → Ranger Encampment | (47, 12) → (1, 12), **(47, 11) → (1, 11)**, **(47, 13) and (47, 14) → (1, 13)** | East |
| T2 | Ranger Encampment → Woodland Entrance | (0, 12) → (46, 12), **(0, 11) → (46, 11)**, **(0, 13) → (46, 13)** | West |
| T3 | Woodland Entrance → Brookside Trail | **(24, 33)**, (25, 33), **(26, 33)** → (25, 1) | South |
| T13 | Brookside Trail → Woodland Entrance | **(42, 0)** and (43, 0) → (43, 32) | North |
| T5 | Ranger Encampment → Gathering Grounds | **(12, 23)**, (13, 23), **(14, 23)** → (13, 1) | South |

Bold marks newly active departure tiles and any corresponding new landing. The closest valid receiving lane is used when the trail mouths differ in width. T1’s northern return uses the middle road row because the tile above is occupied by Buck. The T3 bridge, T13 Entrance-side throat and T5 Gathering Grounds approach retain their original single activators. T4’s angled apron feeds one boundary tile. The cave mouth, cottage doors and other narrow passages retain their previous widths. No painted shoulders were opened beyond the continuous walkable dirt approaches.

The Node inventory verifies all 45 valid approach vectors, arrival positions, follower placements, facing, existing reverse routes, both sides of 16 internal cave tile pairs, repeated T2 crossings, both locked Buck lanes and the locked cave. The production browser transition harness crosses 43 external activators and five internal passages, tests the Buck and ranger locks, and captures both sides. [Wide approaches and landings](wide-exits.webp) · [Narrow and gated transitions](narrow-and-gated.webp)

To reproduce the machine-readable inventory, run `node tools/chapter1-transition-inventory.mjs`. To verify in the browser, run `python tools/check-phase3b-batch2.py --output <scratch-directory>` against the candidate. The full Batch 2 baseline comparison predates this approved change in boundary collision.

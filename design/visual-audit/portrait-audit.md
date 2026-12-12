# Dialogue portraits

[Inventory and measurements](portrait-inventory.csv) · [All expressions](contact-sheets/portraits-all.webp) · [Default expressions](contact-sheets/portraits-neutral.webp) · [Dialogue frame rules](../../src/ui/willowbrook.css#L133) · [Runtime resolver](../../src/data/dialogue-portraits.js)

## Coverage

All **57** PNGs registered in the nine production sets exist on disk. The disk inventory and resolver lists agree. All 57 are byte-identical to the corresponding final framed PNGs in the project’s approved ZIPs. The party detail currently exposes party members’ registered expressions. Other portraits appear through speaker resolution in field and scripted battle dialogue. Corrupted Gaunt’s fallback is Defensive. Purified Gaunt and the other seven sets use Neutral.

| Set | Files | Native dimensions | Sheet |
| --- | ---: | --- | --- |
| Lyra | 10 | 304 × 396 | [Lyra](contact-sheets/portrait-lyra.webp) |
| Halo | 8 | 304 × 396 | [Halo](contact-sheets/portrait-halo.webp) |
| Angel | 8 | 304 × 396 | [Angel](contact-sheets/portrait-angel.webp) |
| Mom | 6 | 304 × 396 | [Mom](contact-sheets/portrait-mother.webp) |
| Dad | 6 | 304 × 396 | [Dad](contact-sheets/portrait-father.webp) |
| Buck | 6 | 304 × 396 | [Buck](contact-sheets/portrait-buck.webp) |
| Elder Whiskerpaw | 6 | 457 × 493 | [Whiskerpaw](contact-sheets/portrait-elder.webp) |
| Corrupted Gaunt | 3 | 304 × 396 | [Corrupted Gaunt](contact-sheets/portrait-gaunt-corrupted.webp) |
| Purified Gaunt | 4 | 304 × 396 | [Purified Gaunt](contact-sheets/portrait-gaunt-purified.webp) |

Emotional comparisons use exact production labels. [Resolve and tension](contact-sheets/portraits-emotions-resolve.webp) · [Concern and regret](contact-sheets/portraits-emotions-concern.webp) · [Surprise and curiosity](contact-sheets/portraits-emotions-surprise.webp) · [Joy and approval](contact-sheets/portraits-emotions-joy.webp)

## PT2-006 · Frame and framing

The border and dark plum field are baked into every file. Every image pixel is opaque. Lyra, the Wibbles, and both Gaunt forms use a strong double gold edge and clipped corners. Mom, Dad, and Buck use a fine edge with small corner details. Whiskerpaw has broader margins, ornate corner flourishes and a wider crop. Character-specific lighting sometimes reaches the source corners, especially Dad’s left edge. The Wibble mattes have vertical dead space around the decorative frame. Corrupted Gaunt places a near-square illustrated area inside an upright matte. The party-detail image uses proportional containment. Dialogue applies a square cover for Corrupted Gaunt and a 304:378 cover for Halo and Angel. Those existing crops reduce dead space and also make the two surfaces present framing differently.

Equivalent boxes reveal meaningful composition differences. Lyra’s face and ears fill more of the window vertically. The parents fill the shoulders and frame but leave different negative space around their ears. Buck trades face height for antlers, some tips already clipped in the source. Whiskerpaw includes staff, tail and torso. Halo and Angel keep a compact body in a roomy silhouette with halo and wings. Corrupted Gaunt’s squat crop still reads imposing because ear and wingspan dominate. Purified Gaunt is more closely framed and his lavender values lift the face. Rendering all heads to a single percentage would crop recognizable features and change the original compositions.

The CSV records corner colors, edge-strip colors and the strongest luminance transition within the first 14% of the left edge. For example, the detected transition is at 8 px for both parents’ defaults, 15 px for Lyra and Halo, 12 px for Corrupted Gaunt and 9 px for Whiskerpaw. These are measured edge features. The stroke, matte and illustrated background have overlapping values, so an exact border thickness would require per-template annotation. The sheets support the observed thick, thin and ornate groupings.

## PT2-007 · Brightness and linework

| Neutral | Mean linear sRGB luminance | Center-half mean | Median HSV saturation |
| --- | ---: | ---: | ---: |
| Lyra | 0.257 | 0.414 | 0.561 |
| Mom | 0.213 | 0.373 | 0.577 |
| Dad | 0.173 | 0.261 | 0.712 |

The raw source confirms the perceived brightness order. Dad’s orange fur yields the highest saturation of the three while his face and background still have lower luminance. A global saturation correction would miss the brightness discrepancy. Lyra uses strong edge separation and large cream and orange highlights. Mom and Dad have finer softer warm shading, less luminous frames and a lower-key backdrop. Within each set the lighting is generally coherent and emotional poses retain stable costume, viewpoint and palette. Across sets, Buck has darker warm shadows and finer face detail, Whiskerpaw has painterly warm fur highlights and the two Gaunt forms intentionally differ in lighting and mood. Halo and Angel are closely paired in line and proportions with individual hues.

Metrics use decoded pixels, linearized sRGB luminance and full-image median HSV saturation. The central half is a consistent rectangle, so it samples varying amounts of face, chest and background. These measurements diagnose composition and exposure differences. A face mask or hand-picked highlights would be needed to prescribe exact tonal adjustment.

## PT2-036 · Determined expressions

Lyra’s lowered, inward brows, narrowed gaze and downturned mouth read as anger under neutral dialogue. Halo couples the same inward brow axis with a strong frown and symmetrical stare. Angel’s Determined uses the same family pose and has a similarly stern reading. Buck’s angled glance and compressed mouth read closer to focus. These are visual judgments and depend on the line beside the art. Verify which current scripted lines select the pose and compare screenshots with the party browser before approving changes. Proposed direction for Lyra and Halo is a calmer locked gaze, less inward tilt, and a level or slightly pressed mouth. Keep portraits for the other expressions. Hold Angel for a family comparison if the Wibble pose is revised.

## Proposed shared standard

- Build a common presentation component for dialogue, scripted battle dialogue and character detail. Reserve a consistent upright viewport with an approved muted plum background and a restrained single gold frame. Preserve aspect ratio. Keep full silhouettes, horns, ears, wings and halos within a per-character safe inset. Balance perceived face scale within related designs, especially the three cats and two Wibbles.
- Prototype fit and matte clipping on the currently approved PNGs first. A shared external frame requires either approved inner crops that fully exclude the baked frames or approved unframed source exports. Adding a second border directly over the existing files would compound the issue. Keep Whiskerpaw’s wider composition, and verify that Gaunt’s square safe area and Buck’s antlers remain intact.
- Test a neutral trio with modest per-character display exposure only if the border and crop pass leaves an obvious imbalance. Compare native artwork and mobile thumbnails. Preview highlights, fur hue and eye contrast before using a non-destructive variant. Prefer local shadow or midtone adjustment to a cast-wide filter.
- Hold selective expression illustration revisions for approval. Crop, pad and UI styling cannot change brows or mouths. Keep art IDs, exact presentation fallback behavior, left placement and responsive dialogue controls stable. Recheck Extra Large, long dialogue choices, level-up art and character switching.

The [Party browser capture](captures/party-lyra-neutral.webp) and [cottage dialogue capture](captures/cottage-tutorial-chair.webp) show the contexts where the shared presentation would apply.

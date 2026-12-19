# Spatial vegetation — prototype

Based on [approved conceptual spec](https://github.com/iramler/paw-quest/issues/123#issuecomment-7826115355). Generate placements independently of frame updates. Same seed/configuration reproduces anchors, size, labels and stable IDs; manual trees always retain identity and placement. Separate anchor generation from species assignment so strength/range can be compared at the identical locations. A jittered 86px grid is thinned according to density and woodland membership, then screened for 58px minimum anchor separation and exclusions for paths, paving, clearings, world bounds and spawn. This is not a Poisson process or reusable production layout. Eight manual fixtures remain even if their species weights are zero; statistics exclude them.

Let S(x) be label at x. For region r, species k:
```
eta_k(x) = log(regionalWeight[r,k] * userWeight[k]) + beta_k . H(x) + strength * Z_k(x)
p_k(x)   = exp(eta_k(x)) / sum_j exp(eta_j(x))
```
Numerically stable softmax; zero-weight species receive probability zero. Sample one categorical label using independent seeded hash-derived uniforms; hash by candidate index in a fixed sorted layout. Synthetic H = wet southern zone, rocky upland (northeast) proxy, meadow/woodland edge. No water or elevation actually modeled. Wet favors willow/sycamore; upland favors pine/spruce; hardwood region favors maple/beech; birch favors edges. Regional baseline composition is in source, global editable multiplicative species weights and selectable presets allow changing composition. Region-specific editing is a future extension; not quotas. Regional categories are simple synthetic rules. 
Z is an independently seeded two-scale interpolated value-noise field, coarse range R and fine R/2. Amplitude and range are tunable, not a calibrated variance or physical correlation length, not an exact Gaussian process. Oak et al currently share common range/strength; species-specific beta and sizes differ. Intercepts and betas are illustrative creator-review parameters. Size is an independent bounded piecewise-uniform draw about each standard height; size variation slider contracts/expands range. Future local dependence of age/height/health and understory conditional on canopy is not implemented.

## Diagnostics
Reported proportions by region and global, Shannon H = -sum p log p (natural log), counts of same-species pairs in 0–144, 144–288, 288–576px annuli, random-label expectation sum n_k(n_k-1)/(N(N-1)), difference. This global permutation expectation can be evaluated analytically given counts; not a formal significance test. Habitat and regional terms already induce spatial structure even at strength 0; compare at identical seeds/anchors, not just against the random-label null. The annular join-rate is a compact empirical spatial diagnostic; per-species indicator semivariograms and region-stratified permutation uncertainty are deferred. Species dots use fixed consistent legend. JSON includes region counts and placement scale.

## Repeated simulation (50 seeds)
Run `node tests/simulate.mjs`. Fixed seed set 1–50 at identical anchors for each strength/range combination. Mean n ~165.3 procedural trees. No frame rendering involved.

| Strength | Range (px) | Same species, <144 px | Global null | Excess | Mean Shannon |
|---:|---:|---:|---:|---:|---:|
| 0 | 380 | .219 | .126 | .093 | 2.053 |
| 1 | 380 | .261 | .130 | .131 | 2.039 |
| 2.3 | 380 | .364 | .135 | .229 | 2.018 |
| 4 | 380 | .463 | .141 | .322 | 1.995 |
| 4 | 120 | .238 | .128 | .110 | 2.047 |
| 4 | 700 | .533 | .166 | .367 | 1.895 |

At 380px, stronger fields produce ~24.4 percentage-point rise in near joins relative to strength zero. At 120px, short-scale structure yields less increase; at 700px, broader fields produce large blocks and lower average diversity. Random-label expected rate rises .126→.141 and H falls, so marginal species proportions are NOT invariant. The full [JSON](spatial-experiment.json) includes absolute proportions, join-rate SD across seeds, near/mid/far rates, Shannon and ranges. Compare marginal changes before selecting a preferred preset, potentially calibrate intercepts to target proportions over many seeds. No ecological accuracy claim.

## Region-conditioned sensitivity check
A separate reproducible calculation in `tests/regional-diagnostics.mjs` compares each pair to the expected join probability under random labeling **within its respective regional categories**, using finite-population adjustment for pairs in the same region. It preserves regional counts, not finer continuous covariates. It also computes per-species indicator semivariograms over the three annuli and pooled regional proportions. This clarifies the contribution of regional labels versus the correlated field.

| Strength | Mean per-seed near excess over conditional regional null | Pooled near actual | Pooled regional null |
|---:|---:|---:|---:|
| 0 | .014 | .219 | .206 |
| 1 | .053 | .262 | .208 |
| 2.3 | .167 | .365 | .197 |
| 4 | .276 | .462 | .187 |

Range fixed at 380px, 50 seeds. Region and habitat covariates already contribute near joins at strength 0, while the field intensifies residual proximity well beyond regional structure. Pooled and mean-per-seed results need not be identical because pair counts vary. This is descriptive sensitivity evidence, not a fitted spatial ecological model; finer covariate stratification would be needed for conditional inference. [Regional experiment JSON](regional-experiment.json).

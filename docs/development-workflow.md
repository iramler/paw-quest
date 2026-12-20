# Paw Quest development workflow

Standing policy adopted December 20, 2026. This is a living document.

## Priorities

The primary objective is to deliver a playable, enjoyable story for the intended players, with incremental improvements to graphics, controls, combat, and engine quality. Favor chapter completion and player-facing value over unnecessary engineering complexity.

## Model and reasoning selection

The project owner selects the model and thinking level before implementation. Use GPT-6.2 Sol Medium by default (or a comparable balanced coding configuration as models evolve). Use Instant for routine discussion, narrative planning, and simple drafting. Escalate to High for difficult debugging, novel systems, rendering optimization, or high-risk shared-system changes. Reserve Extra High for exceptional architectural complexity. Escalate specific unresolved problems rather than repeating entire tasks. Actual allowance savings are not established; evaluate successful work, rework, and usage together.

## Implementation cycle

1. Establish focused requirements and acceptance criteria with the owner.
2. Implement in the designated development branch or edition, reusing established systems.
3. Run relevant automated tests and report limitations.
4. Have the owner playtest significant user-facing changes on physical devices.
5. Correct reported issues with focused follow-up tasks.
6. Perform broader release validation before authorized public deployment.

Avoid comprehensive repository audits, extensive plans, repeated verification of unchanged systems, and lengthy reports for routine tasks. Record unrelated issues for later consideration. Keep production safeguards, save compatibility, and edition isolation intact.

## Testing policy

| Activity | When appropriate |
| --- | --- |
| Targeted automated tests | Relevant implementation changes |
| Full Node.js regression suite | Core gameplay or shared-system changes |
| Chromium automation | Significant browser-facing gameplay or UI changes when useful |
| Firefox and WebKit automation | Browser-specific concerns or major release validation |
| Performance benchmarks | Rendering or performance-related changes |
| Physical-device playtesting | Significant user-facing changes |
| Comprehensive regression validation | Before major public releases |

Retain Playwright and CI infrastructure. Do not disable required checks or bypass failures. Routine sessions need not manually invoke every browser suite. Existing CI may still run its configured checks.

The owner can manually verify desktop Chrome and Firefox, Android Chrome, and iPad Safari as appropriate. Physical devices are especially useful for touch controls, perceived stuttering, rotation, and visual quality. Manual testing complements rather than guarantees automated regression coverage.

## Reporting and release safety

Provide concise summaries of implementation, tests run and omitted, known defects, and recommended manual checks. Do not expand scope without approval. Do not merge or deploy without authorization. Documentation should be proportional to the change.

## Review

Revisit this policy as the codebase, available models, allowance constraints, and release needs evolve. The guiding principle is sufficient verification, not exhaustive verification.

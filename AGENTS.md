# Paw Quest — Agent instructions

Read [development workflow](docs/development-workflow.md) for the project owner's standing development policy.

- Prioritize playable story content, player experience, and maintainability over unnecessary technical sophistication.
- Keep implementation within the requested scope. Inspect relevant files and dependencies; avoid broad audits, speculative refactors, and unrelated fixes.
- Reuse established architecture and approved assets. Preserve existing gameplay, save compatibility, and edition isolation unless changes are explicitly authorized.
- Use a brief plan when useful, then implement. Ask before expanding scope.
- Run targeted automated tests appropriate to the changes. Run broader gameplay regression tests when core systems or shared dependencies change.
- Do not routinely run the full Chromium, Firefox, and WebKit matrix or performance benchmarks. Use browser-specific tests when relevant, and broader validation for major releases.
- Leave physical-device testing and subjective visual/playability assessment to the project owner unless explicitly requested otherwise.
- Keep existing CI and test infrastructure intact. Do not disable required checks to save resources.
- Work in the designated development branch or edition. Do not merge, deploy, or modify published editions without authorization.
- Record unrelated defects without investigating or fixing them unless they block the requested task or create a material safety risk.
- Report changes, tests run and omitted, known limitations, and focused manual testing steps concisely. Do not claim unperformed verification.

Use sufficient, risk-proportionate verification rather than exhaustive verification.

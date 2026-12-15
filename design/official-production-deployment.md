# Paw Quest GitHub Pages deployment

December 15, 2026. Deployment infrastructure for Chapter 1, ahead of the final Christmas release.

## Public addresses

GitHub Pages serves these routes under [https://iramler.github.io/paw-quest/](https://iramler.github.io/paw-quest/).

| Path | Before activation | After activation |
| --- | --- | --- |
| `/` | Project introduction | Official game title screen and canonical public address |
| `/chapter1/` | Chapter 1 development candidate | Redirect to the official title screen |
| `/preview/` | Unpublished | Development build with Playtest tools enabled |
| `/about/` | Unpublished | Existing Behind the Game page |
| `/willowbrook/` | Original edition | Original edition with its current runtime and save namespace |
| `/behind-the-game.html` | Behind the Game | Existing direct link to the same page |
| `/development-journal.html` | Development journal | Existing journal address |
| `/project.html` | Unpublished | Former project introduction |

The existing visual comparisons and sandboxes also retain their public routes. The About alias resolves the existing relative links from the same site directory. Legacy Chapter 1 game links preserve query parameters and fragments. A legacy `?dev=1` link opens Preview.

## Build and storage

The previous Pages source is branch publishing from `main`. The most recent successful deployment and regression run both used [`2e8966f4c450bbe10dd3bb64185a185615a1c056`](https://github.com/iramler/paw-quest/commit/2e8966f4c450bbe10dd3bb64185a185615a1c056). This is the initial stable game commit and the pre-activation rollback reference. The [prior Pages run](https://github.com/iramler/paw-quest/actions/runs/49620038202) records the live baseline.

The **Paw Quest Pages** workflow builds a single static artifact. It assembles production from the immutable `production` SHA in `.github/pages-releases.json`, Preview and the About and journal pages from the current checkout, and Willowbrook and its companion demos from the `willowbrook` SHA. Matching builds share the runtime. Distinct builds carry their own modules, art, audio and runtime manifest so a development asset update cannot change the official game. Pull requests build and test artifacts. Only current `main` runs can publish to Pages.

Browser storage is scoped to the origin. The new URL stays on the same origin and reuses the existing save namespace, version 1 JSON envelope and `woodland-redesign` edition. There is no save migration. Visiting either official entry point keeps all three manual slots, the autosave and the existing import/export flow. Suspended battles remain version 1 records in the `continuations` store of the `paw-quest-battle` IndexedDB database, using the same namespace as the corresponding save slots.

| Game | Manual and autosave keys | Suspended battle record key |
| --- | --- | --- |
| Official Chapter 1 | `paw-quest.chapter1.save.{1,2,3,auto}` | `paw-quest.chapter1.save.battle-continuation` |
| Preview | `paw-quest.chapter1.dev.save.{1,2,3,auto}` | `paw-quest.chapter1.dev.save.battle-continuation` |
| Original Willowbrook | `paw-quest.save.{1,2,3,auto}` | `paw-quest.save.battle-continuation` |

Preview exports retain the existing `development` marker and official import rejects them. Existing preference sharing between the public editions remains as before. Saves remain local to the browser profile, and switching devices or profiles requires JSON export and import for ordinary progress.

## Activate after creator approval

1. Merge this pull request. The initial release pin already selects the stable Chapter 1 build.
2. Open [Settings → Pages](https://github.com/iramler/paw-quest/settings/pages) and choose **GitHub Actions** under **Build and deployment → Source**.
3. Run **Paw Quest Pages** from `main` in [Actions](https://github.com/iramler/paw-quest/actions/workflows/pages.yml). Confirm the `deploy` job succeeds. The merge may start a run before the source switch, so use a new run after switching.
4. Open the live root and legacy Chapter 1 address, then verify Preview, About and Willowbrook on the same origin. Use a browser profile with existing Chapter 1 progress to confirm the save list and Continue. Scan the printed or PDF QR code if the booklet uses one.

See [GitHub’s Pages publishing source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Promote a verified build or roll back

Use Preview from `main` for playtesting. Record the full commit SHA shown in the successful Pages run when testing. Before promotion, confirm that Preview tested the intended commit. Open a pull request changing only the `production` SHA to that verified commit. Review and merge after the artifact and regression checks pass. The resulting deployment publishes the new production game at the same canonical URL. Ordinary merges update Preview while continuing to use the recorded production pin.

To roll back the official game, restore the last known good `production` SHA in a new pull request and verify that the resulting Pages deployment succeeds. Keep the `willowbrook` pin. When rolling back past a future save-format change, verify that the older game can read saves written by the newer release before deployment. For an emergency reversion of the initial routing change, create a branch at `2e8966f4c450bbe10dd3bb64185a185615a1c056` and switch Pages to **Deploy from a branch**, using that branch’s root. That restores the prior public layout, including the playable `/chapter1/` URL.

## Verification

The [Tests workflow](https://github.com/iramler/paw-quest/actions/runs/49639403570) passed all 357 Node tests and the 1,000-trial seeded balance simulation. The deployment tests cover route generation, runtime separation when builds differ, asset URLs, legacy redirects, same-origin storage keys and isolated preview and Willowbrook keys. Pages builds and runs Chromium against the unpackaged site under the real `/paw-quest/` path prefix.

The [staged Chromium smoke test](https://github.com/iramler/paw-quest/actions/runs/49639403574) passed. It covered title and new game, opening dialogue, older Chapter 1 saves, JSON export and import, autosave on region transition, keyboard movement, Gaunt's opening cinematic, regular battle, asset responses, audio activity, and IndexedDB suspension and resume across entry points. It also verified About and journal links, refresh, mobile landscape touch and simulated gamepad movement.

Preview is publicly accessible. Its noindex directive asks search engines to exclude it from results.

The live root continues to serve the project introduction while the release awaits approval. After activation, verify audio by listening, plus the layout and touch controls on physical iOS and Android devices and controls on a physical gamepad. A Pages-hosted check is required to verify HTTPS and caching behavior at the canonical URL.

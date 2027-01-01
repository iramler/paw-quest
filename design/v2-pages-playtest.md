# Updating the existing V2 playtest

Only the Pages workflow on main publishes. Leave the Christmas, Classic and Willowbrook pins and draft development PR alone. After verifying V2, submit a small Pages PR changing only the full source commit in .github/v2-playtest.sha. Review the staged artifact and required checks before merging the Pages change. Revert the pin for a rollback.

The builder fetches the pinned commit, checks the actual Git revision and copies a detached checkout into a version-specific directory under v2/runtime. Only v2/index.html selects that graph. A build-specific URL covers dynamic imports, data, styles and images. The production assets are copied only if their Git tree matches the V2 source. The build stops on incompatible assets. Playtest tools read the generated v2/build.js within the loaded runtime. It reports V2 source, UTC assembly time and the actual active profile, independent of main or any branch subsequently advancing. Local, unstamped copies explicitly show local/unpublished.

Open /v2/?dev=1&xmas05=1 and select Playtest tools. Compare the first ten characters with the pin, check Christmas playtest (xmas05) and copy the details if needed. Test both regular beetles on Rocky Foothills southern ascent. Confirm the public entry and its modules are unchanged. An already running page can retain its old code. Save and reopen the URL after the Pages cache expires (typically ten minutes). Never clear site storage.

The original Pages V2 entry loaded the release and used standard development saves even with xmas05=1. If slots seem empty, open /v2/?dev=1 without xmas05 to reach the existing standard V2 developer slots. The experimental namespace stays separate. Never overwrite one profile with another automatically.

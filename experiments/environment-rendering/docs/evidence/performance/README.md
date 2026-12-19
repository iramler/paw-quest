# Performance evidence

Screening run: [Actions 50512813451](https://github.com/iramler/paw-quest/actions/runs/50512813451), baseline instrumentation commit [7572830c](https://github.com/iramler/paw-quest/commit/7572830c822ae365ae08c7a14f13ddf09a16c1f8). Raw samples preserved losslessly in gzip-compressed JSON; summary JSON omits the warmup and measured frame arrays for readability. Unzip with `gzip -dc filename.json.gz` or Python gzip. Browser cadence and synchronous painter are distinct; see [methodology](../../PERFORMANCE.md).

Confirmation run: [Actions 50513667142](https://github.com/iramler/paw-quest/actions/runs/50513667142), runtime commit [95cec051](https://github.com/iramler/paw-quest/commit/95cec051ce6130e4ebc52a69834dcb965b274053). Each engine has two paired repetitions per condition and lossless compressed frame samples.

| Engine | Screening | Confirmation |
|---|---|---|
| Chromium | [raw](screening/chromium.json.gz) · [summary](screening/chromium.summary.json) | [raw](confirmation/chromium.json.gz) · [summary](confirmation/chromium.summary.json) |
| Firefox | [raw](screening/firefox.json.gz) · [summary](screening/firefox.summary.json) | [raw](confirmation/firefox.json.gz) · [summary](confirmation/firefox.summary.json) |
| WebKit | [raw](screening/webkit.json.gz) · [summary](screening/webkit.summary.json) | [raw](confirmation/webkit.json.gz) · [summary](confirmation/webkit.summary.json) |

[Matched browser screenshot gallery](confirmation/gallery/README.md) · [Performance methodology, results and remaining limits](../../PERFORMANCE.md). Browser-specific hardware blocks and short headless measurement windows limit generalization to production devices.

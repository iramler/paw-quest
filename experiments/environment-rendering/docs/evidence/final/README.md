# Final browser evidence

Executed on exact branch code at `ae2fd49089aa8b4edfe398fe77a8d9c43f841b00`: [GitHub Actions run #8](https://github.com/iramler/paw-quest/actions/runs/50505714290). Final documentation commit adds evidence only. These are unmodified JPEG screenshots created directly by Playwright on the local developer server, headless Chromium desktop at 1180×720 DPR1. Firefox reveal image also retained to demonstrate the fractional seam correction. No generated concept illustrations.

| Capture | Image |
|---|---|
| Open meadow | [01](screenshots/01-open-meadow.jpg) |
| Winding path | [02](screenshots/02-winding-woodland-path.jpg) |
| Mixed woodland | [03](screenshots/03-mixed-woodland.jpg) |
| Spatially clustered woodland | [04](screenshots/04-clustered-woodland.jpg) |
| Stone paving | [05](screenshots/05-stone-paving.jpg) |
| Normal canopy (Lyra obscured) | [06](screenshots/06-canopy-normal.jpg) |
| Local canopy reveal | [07](screenshots/07-canopy-reveal.jpg) |
| Diagnostics / ground anchors / footprints | [08](screenshots/08-diagnostics.jpg) |
| Same anchors: zero field strength | [09a](screenshots/09a-weak-spatial.jpg) |
| Same anchors: strength 4 | [09b](screenshots/09b-strong-spatial.jpg) |
| Nominal village zoom 0.72 | [10a](screenshots/10a-village-zoom.jpg) |
| Closer camera 1.15 | [10b](screenshots/10b-close-zoom.jpg) |

[Firefox post-seam-fix reveal](firefox-canopy-reveal.jpg); compare [prior Firefox image](../optimized-before-seam-fix/07-canopy-reveal-firefox.jpg) where a thin vertical line appeared near the center. The line is absent in the new screenshot. This is representative visual evidence, not proof for every possible zoom/browser/camera combination.

Performance data: [Chromium](chromium.json), [Firefox](firefox.json), [WebKit](webkit.json). [WebKit actual high-DPR winding path](webkit-woodland-path.jpg). WebKit functional tests passed but performance missed target; its desktop profile ran at DPR2 (2360×1440 backing).

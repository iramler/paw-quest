# Playing the V2 development edition

Open [V2](https://paw-quest-v2-dev.tealalto64.chatgpt.site) in your browser and sign in with the owning ChatGPT account. For fixture testing use [V2 playtest tools](https://paw-quest-v2-dev.tealalto64.chatgpt.site/?dev=1). Look for V2 · DEV before starting. For a local copy, check out implementation/v2-responsive-navigation, run npm ci and npm run dev, then visit http://127.0.0.1:8080/v2/. The server is loopback only. A fresh directory produced with node tools/stage-v2.mjs ../v2-static can be served independently over HTTPS.

1. Try Pixel 7 Chrome, iPad Safari and desktop. Record the OS, browser, orientation, and whether fullscreen is active. Start with normal motion. Try portrait first and leave browser controls visible.
2. Start New Game. Check whether the village briefly remains visible behind the first waking line. Rotate midway through the opening, during a line with a portrait, and again when walking. Check for repeating music, missing words, jumps, or movement after releasing a button.
3. Tap clear floor once and twice. Redirect, then interrupt using arrows, the pad and a controller. Drag and use two fingers. Try an unreachable tile. Tap Dad, then the threshold. Verify one conversation and one chapter title.
4. Check Party, abilities, Journal, Bestiary, Regional Map after acquiring it, Settings with larger text, and Save and Load. Rotate with a detail pane open. Save slot 1, reload, and restore. Test export and reimport using a spare V2 slot.
5. Use ?dev=1 for separate playtest fixtures. Check signs, berries, the fallen tree, Stumpcrusher, Spiritstone and Hidden Hollow. Rotate during scripted walking and near a door. Check followers, encounter timing, and whether a route unexpectedly resumes.
6. In combat rotate before and after Attack, select a target, back out, try Special, Defend and Flee where legal. Inspect party HP/MP, enemy labels, settings, suspend/resume, and results. Check Gaunt and the ending on a later save.
7. Report map, nearby landmark, steps, expected and actual result, screenshot or recording, and whether the issue repeats. Keep Christmas saves separate.

# Paw Quest Christmas booklet production report

Final review edition · December 15, 2026

## Sources and game build

The editable master, reference PDF, and artwork production report are the approved Flying Wibble revision in [design/booklet](https://github.com/iramler/paw-quest/tree/aa50260d0d00344620cf7889a0411d6240f6f1d6/design/booklet).

- [Paw_Quest_Booklet_Wibble_Revision.pptx](https://github.com/iramler/paw-quest/blob/aa50260d0d00344620cf7889a0411d6240f6f1d6/design/booklet/Paw_Quest_Booklet_Wibble_Revision.pptx)
- [Paw_Quest_Booklet_Wibble_Revision.pdf](https://github.com/iramler/paw-quest/blob/aa50260d0d00344620cf7889a0411d6240f6f1d6/design/booklet/Paw_Quest_Booklet_Wibble_Revision.pdf)
- [Paw_Quest_Booklet_Artwork_Production_Report.md](https://github.com/iramler/paw-quest/blob/aa50260d0d00344620cf7889a0411d6240f6f1d6/design/booklet/Paw_Quest_Booklet_Artwork_Production_Report.md)

The live Chapter 1 GitHub Pages deployment succeeded at [aa50260d0d00344620cf7889a0411d6240f6f1d6](https://github.com/iramler/paw-quest/commit/aa50260d0d00344620cf7889a0411d6240f6f1d6). Screenshots came from Chromium running the deployed revision's game code and art in a local HTTP mirror. Captures used isolated saves built with the existing playtest fixtures and the shipped encounter previews. Overworld screenshots came from the normal game view. Battle previews used the same production renderer and command flow, with the preview-exit control hidden for capture. No game source, assets, or saves in the repository were changed.

## Page audit

| Page | Content | Change or audit result |
| --- | --- | --- |
| 1 | Cover | Reviewed the approved Lyra and redesigned Halo illustration, the Chapter 1 label, and cover framing. |
| 2 | Welcome to Paw Quest | Reviewed the woodland illustration, opening text, and footer. |
| 3 | Welcome to Willowbrook | Reviewed the village illustration and the description of Willowbrook. |
| 4 | Lyra | Checked the approved portraits and the description of sword and healing abilities against the game. |
| 5 | Halo | Retained the approved redesigned profile art and two portraits. Removed the comma between the final two parts of the sentence about Halo’s expressions and companionship. Reviewed Heal and Holy Light against the game. |
| 6 | A Friend in Need | Reviewed the approved Gaunt and redesigned captive Angel illustration and the rescue premise. |
| 7 | The Rescue Quest | Replaced the image with Lyra and redesigned Halo setting out below the Trail Keeper’s sign and beside the first Woodland Entrance bridge. |
| 8 | Elder Whiskerpaw | Reviewed approved portraits, the guidance description, and footer. |
| 9 | Buck | Checked the mentorship and sparring description against the game and reviewed the approved portraits. |
| 10 | Life in Willowbrook | Refreshed the view of the village well, cottages, and neighbors. Retained the four small game sprite samples at their approved scale. |
| 11 | Take a Look Around | Refreshed the riverside path and Lyra’s conversation with Velma. Preserved the wide crop and the two caption positions. |
| 12 | Beyond Willowbrook | Replaced the bridge image with Lyra and redesigned Halo on the northern Brookside Trail crossing. |
| 13 | Whiskerpaw’s Map | Reviewed the approved map illustration, label readability, and description. |
| 14 | Bouncing Trouble | Replaced the Green Blob and Amber Blob battle screenshot with the current command view. Checked both names and descriptions against the current monsters. |
| 15 | Curious Creatures | Replaced the Sporeling and Buzzbloom target-selection screenshot. Shortened the Bestiary caption to one line to clear the picture edge. |
| 16 | Explore Your World | Replaced the three gameplay views with Woodland Entrance, Gathering Grounds, and Ranger Encampment scenes. All three show the redesigned Halo. |
| 17 | Fight Together | Replaced both screenshots with live action frames showing Lyra’s Power Slash and Halo’s Heal. Verified the captions against the selected actions. |
| 18 | A World Still Growing | Reviewed the original cottage and rabbit sketches and the future-adventure copy. |
| 19 | From Your Imagination | Reviewed the original sketches and the approved Gaunt and redesigned Angel art crops. |
| 20 | New Faces Await | Reviewed the four approved character illustrations, their crops, and spacing. |
| 21 | Beyond the Woodland | Reviewed the silhouette teaser and the caption spacing. |
| 22 | For My Favorite Adventurer | Verified that the photo placeholder and original editable dedication text are ready for the creator. |
| 23 | Begin Your Adventure | Verified the printed URL, PDF hyperlink, and QR payload against the live Chapter 1 page. Updated the QR picture’s descriptive metadata. |
| 24 | Back cover | Reviewed the paw artwork, edition and holiday text, and frame. |

## Gameplay image provenance

| Page | View | Capture source |
| --- | --- | --- |
| 7 | Lyra and Halo leave Willowbrook | Woodland Entrance, near the west bridge and Trail Keeper |
| 10 | Village life | Willowbrook, looking across the village well toward the cottages |
| 11 | River exploration | Willowbrook, east bank near Dock |
| 11 | A friendly conversation | Willowbrook, Lyra’s “What did you lose?” dialogue with Velma |
| 12 | Woodland bridge | Brookside Trail, northern bridge |
| 14 | Battle commands | Green Blob and Amber Blob, Woodland Entrance playtest battle preview |
| 15 | Target selection | Sporeling and Buzzbloom, Woodland Entrance playtest battle preview |
| 16 | Main woodland view | Woodland Entrance crossroads |
| 16 | Lower-left view | Gathering Grounds north trail junction and bridge |
| 16 | Lower-right view | Ranger Encampment near the fire and tents |
| 17 | Power Slash | Lyra attacking a Green Blob, Woodland Entrance playtest battle preview |
| 17 | Heal | Halo casting Heal during a Buzzbloom encounter, Woodland Entrance playtest battle preview |

The nine Flying Wibble replacements are on pages 7, 12, 14, 15, 16, and 17. The three additional Willowbrook captures on pages 10 and 11 bring the village views up to the same build. Angel remains in the approved story illustration and character-sketch comparison. The selected screenshots stay within early exploration and regular combat.

## Printing and verification

- The PowerPoint and print PDF contain 24 full-color portrait pages. The PDF page boxes measure 396 × 612 points, or 5.5 × 8.5 inches, in sequential reading order. The cover and back cover are unnumbered. Interior footers run from 2 to 23.
- Existing text and photo-placeholder shapes remain editable. Each screenshot remains a separately replaceable picture in the original frame. All approved illustrations retain their original pixel dimensions, framing, and placement. Larger opaque images were encoded as high-quality JPEGs to fit the repository upload limit. Transparent images and the QR code retain their existing encoding. Obsolete unreferenced slide image relationships were removed.
- All 24 revised PowerPoint pages were rendered to the print PDF and inspected. The replacement screenshot objects have effective placement resolutions of 436 to 940 PPI in PowerPoint. The print PDF uses a 450 PPI downsampling target for higher-resolution images. The contact sheet includes every page in reading order. Review covered names and terminology, chapter numbering, Oxford commas, crop and scale, contrast, text wrapping, spacing, and margins.
- The page 23 QR code decoded in the exported PDF to [the Chapter 1 game](https://iramler.github.io/paw-quest/chapter1/). The visible URL and the clickable PDF link match.
- The original cover art is about 191 PPI at placement size. Several small source sprites, sketches, and concept images also have a lower native sampling density. These retain their approved dimensions and appearance. Check the cover and small artwork in a physical proof.
- The PDF uses embedded fonts from the export environment. The PowerPoint preserves the master’s Georgia and Calibri settings. Microsoft PowerPoint rendering and a physical press proof are pending.
- The PDF contains no imposed spreads, printer marks, or added bleed. Confirm any trim, binding, or bleed requirements with the printer before authorizing the run.

## Creator handoff

1. Personalize page 22 in PowerPoint and insert the photograph.
2. Export a fresh 24-page PDF after the dedication edit. Check page 22 and scan the QR code in the exported copy.
3. Approve a physical proof and confirm paper, color, binding, and any printer-specific requirements.

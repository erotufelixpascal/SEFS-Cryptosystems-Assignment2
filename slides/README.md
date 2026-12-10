# Slides

| File | What it is |
|---|---|
| `Group 6 SEFS Presentation v16.pptx` | **The current deck:** v15 with edits made by hand in PowerPoint (not in `build_slides.js`) |
| `Group 6 SEFS Presentation v15.pptx` | **The deck (13 slides).** Title, introduction and objectives, literature review, methodology, layered design, security goals (CIA), cryptographic choices and why, tampering simulation, Part 4 interoperability with Group 3 (in progress), result, full results, limitations (the three strongest of SEFS and of the study), conclusions |
| `Group 6 SEFS Presentation v14.pptx` | Earlier deck: longer limitations slide (five points per side) |
| `Group 6 SEFS Presentation v13.pptx` | Earlier deck: had the status slide instead of cryptographic choices |
| `Group 6 SEFS Presentation v12.pptx` | Earlier deck: had intent vs delivered instead of Part 4 |
| `Group 6 SEFS Progress v11.pptx` | Earlier full deck (46 slides): introduction and objectives, literature review and research gaps, methodology, full system design and flow, Parts 1–3, security goals (CIA), extension experiment, full results table (from analysis/results.md) and conclusions. Built without layout placeholders or theme colours, so it displays the same in PowerPoint, WPS Office and previews |
| `Group 6 SEFS Progress v10.pptx` | Earlier deck: methodology moved after the introduction, threats and intent slides |
| `Group 6 SEFS Progress v9.pptx` | Earlier deck: first version with introduction, methodology (inside the extension section) and full results |
| `Group 6 SEFS Progress v8.pptx` | Earlier deck (42 slides) |
| `Group 6 SEFS Progress v7.pptx` | Earlier deck |
| `Group 6 SEFS Progress v6.pptx` | Earlier deck: Parts 1–3, security goals (CIA) |
| `Group 6 SEFS Progress v5.pptx` | Earlier deck: Parts 1 and 2 |
| `Group 6 SEFS Progress v4.pptx` | Previous progress review, kept for reference |
| `Group 6 SEFS Summary v11.pptx` | Earlier short version (13 slides) of v11: introduction and objectives, literature review, methodology, status, design, CIA, tampering, results, intent vs delivered, threats to validity, conclusions. |
| `Group 6 SEFS Summary v10.pptx` | Earlier short version (13 slides) of v10 |
| `Group 6 SEFS Summary v9.pptx` | Earlier short version (13 slides) of v9 |
| `Group 6 SEFS Summary v8.pptx` | Earlier short version (10 slides) of v8 |
| `build_slides.js` | Generates the deck. Edit this, not the .pptx. The `DECK` list at the top chooses which slides go in, by title (`DECK = null` builds every slide, as in the earlier full decks) |

From v12 on there is one deck. v16 contains hand edits made in PowerPoint; a rebuild from `build_slides.js` (next: v17) will not include them unless they are added to the script. Versions up to v11 had a full Progress deck and a separate Summary; they are kept for reference.

## Updating the deck when a part is finished

1. In `build_slides.js`, set the part's flag in `DONE` to `true` .
2. Update that part's line in `STATUS` (state `"done"` and its detail text).
3. Bump the version in `OUT` (for example `v17`), so earlier decks are kept, never overwritten.
4. Rebuild from this folder:

   ```
   npm install        # first time only
   node build_slides.js
   ```

The status slide, test chart and "Next steps" list update automatically from the `DONE` flags. Part 4 has a progress slide; update `part4()` when the exchange with Group 3 is finished.

Edits made directly in PowerPoint are lost on the next rebuild, so make lasting changes in `build_slides.js`.

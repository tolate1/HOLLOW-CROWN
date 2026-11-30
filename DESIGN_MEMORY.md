# HOLLOW CROWN design contract
Reference: user-provided medieval pixel-art city screenshot (cropped game portion in review/reference_crop.png). Clear, lush terrain, stone walls, layered orange and blue roofs, dense readable urban composition. Keep current RPG and controls unless explicitly changed; no superficial color variants as content. Developer performs regressions and provides raw evidence; Reviewer alone approves the quality gate. main stable; development PR only, no force push or merge until approval and user authorization. 8/10 per component required, 9–10 target. Issue #1 remains open.

## D016 — physical district blocks, not facade recolors
City tier composition is part of the art contract. Actual footprint arrangement, navigation and renderer share the same data. Six joined groups per tier are a first composition pass, not evidence of AAA. Match the user's screenshot's hierarchy and density without sacrificing playable routes. World outside deliberate masks and unchanged HUD statistics must remain pixel-equivalent. Control styling may change explicitly; preserve input and tap targets. Independent Reviewer decides approval.
## D017 — runtime persistence regression
Avoid generic names in inline handlers, especially `write` (document.write can shadow it). Use explicit unique `persistHC`; real visible settings and reload are mandatory QA. Mock storage and stepped recordings are not real reload or motion evidence.

## HC-017 — Focused architectural vertical slice
One coherent connected landmark with shared material language and courtyard is the unit of art direction, not isolated roof edits. Preserve other tiers in this iteration with exact pixel equality; test local bounds and use actual drawn extent to fit atlases. Prior reviewer status CHANGES REQUIRED. Independent art score not inferred from passing tests.

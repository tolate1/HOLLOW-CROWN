# HOLLOW CROWN design contract
Reference: user-provided medieval pixel-art city screenshot (cropped game portion in review/reference_crop.png). Clear, lush terrain, stone walls, layered orange and blue roofs, dense readable urban composition. Keep current RPG and controls unless explicitly changed; no superficial color variants as content. Developer performs regressions and provides raw evidence; Reviewer alone approves the quality gate. main stable; development PR only, no force push or merge until approval and user authorization. 8/10 per component required, 9–10 target. Issue #1 remains open.

## D016 — physical district blocks, not facade recolors
City tier composition is part of the art contract. Actual footprint arrangement, navigation and renderer share the same data. Six joined groups per tier are a first composition pass, not evidence of AAA. Match the user's screenshot's hierarchy and density without sacrificing playable routes. World outside deliberate masks and unchanged HUD statistics must remain pixel-equivalent. Control styling may change explicitly; preserve input and tap targets. Independent Reviewer decides approval.
## D017 — runtime persistence regression
Avoid generic names in inline handlers, especially `write` (document.write can shadow it). Use explicit unique `persistHC`; real visible settings and reload are mandatory QA. Mock storage and stepped recordings are not real reload or motion evidence.

## HC-017 — Focused architectural vertical slice
One coherent connected landmark with shared material language and courtyard is the unit of art direction, not isolated roof edits. Preserve other tiers in this iteration with exact pixel equality; test local bounds and use actual drawn extent to fit atlases. Prior reviewer status CHANGES REQUIRED. Independent art score not inferred from passing tests.


## D018 — district composition as a playable architectural system
A district is a hierarchy of connected footprints, walkable curved routes, a civic space, material language and landmark silhouette. Do not solve repetition with palette swaps or extra detached houses. All visible connector geometry belongs to the same collision/navigation plan. Preserve the cathedral precinct as one landmark within the tier-4 city, not as the only authored part. Village and isolated HUD statistics remain exact protected regions; changed city regions require geometry-derived masks and paired frames. Passing tests prove implementation and regression coverage, never AAA art quality.
## D018-QA — independent acceptance remains mandatory
Use exact candidate SHA, matched desktop/mobile frames, actual Component Lab previews, real HTTP progression and runtime artifacts. Chromium touch emulation is not a physical phone; one-enemy stage fixtures are not a full campaign. Keep Issue #1 open until the independent Reviewer confirms each acceptance criterion and scores components at least 8/10.


## D018-stabilization
Painted access courts must extend beyond collision and navigation padding. Atlas backing must include suburbs and measured transparent geometry. Independent QA failures must be reported without masking later suite outcomes.

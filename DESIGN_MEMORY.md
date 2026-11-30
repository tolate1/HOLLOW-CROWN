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

# 0.19 — Chronicle & Forge / unified development loop
Baseline 9171043d4a50ffea0a2b99d2c84454deec245837; CI 46394925862 passed all 17 suites, real-origin runtime 67.78 s, p50 16.7 ms, p95 33.4 ms, audio peak -9.3 dB. User has replaced separate reviewer handoff with self-audit and correction loops. No AAA approval inferred from CI.
- Rebuilt main navigation, chronicle slots, profile, settings, equipment and forge screens with a shared warm ink/brass style, custom SVG iconography, consistent hierarchy, responsive targets and scroll behavior. Battle canvas, stats, art and geometry unchanged.
- Three optional permanent gold investments: damage +1 per rank, dodge cooldown -0.2 s per rank, on-kill healing +2 per rank. Three ranks each, escalating costs, stage gates, purchase guard, legacy save defaults and persisted state. No unpurchased combat behavior change. Balance is provisional, not playtested.
- progression19.py exercises four viewports, real HTTP save/reload, settings, purchases, cap, insufficient funds, actual combat effects, back navigation and screenshots. Existing regression suites retained.
- Next: inspect actual UI captures, correct visual and functional failures; then character silhouettes, animation, impact effects, atmosphere and combat HUD. Full self-benchmark must distinguish measured results, code-only review, and N/A; no issue closure or merge until verified.

# 0.20 — Ashlands / terrain & atmosphere
Baseline exact f8cdd88a6952fde65788988f4dbbef5354fa5fae. 0.19 CI 46397313120: 18 suites passed, real runtime 65.53s, p50 16.7ms, p95 16.8ms. Inspected actual mobile 0.19 screenshots: clean hierarchy but background competes with titles, return is buried at bottom of scrolling forge; fix both.
- Three muted, authored terrain palettes, world-space low-frequency color fields and coherent grass tufts, worn margins, staggered beveled cobbles, deterministic bounded tile caches. New oak/conifer/rounded tree silhouettes, low brush/stone/relic props in verified off-road free cells, ground shadows and restrained screen lighting. City layouts, actor rendering, collision, combat, audio and stage I canvas unchanged. Props are intentionally nonblocking.
- Forge return stays outside scrolling panel and menu backdrop improves header contrast. Historical 0.16/0.18 pixel-scope fixtures now explicitly use pinned 0.19 for old comparisons (they cannot truthfully assert no city-wide art change); their live geometry/dispatch/UI checks still target index.html. New review20.py verifies exact game state/nav equality, stage I pixel equality, intended city-wide changes, darker value, cold/warm deterministic renders, off-road props, actual screenshots at both sizes, and return visibility.
- JS syntax passed. Browser evidence and self-score pending until candidate captures are inspected. Next: refine actual art based on captures, then actor redesign and combat VFX. No merge, no AAA approval.

## 0.20 second pass — actual raster inspection and correction
Local Chromium used the exact first candidate HTML blob 20394a509cdb1baf2146da304e611a10de6d6641. Eight paired desktop/mobile fixtures showed exact state and navigation equality, deterministic cold/warm rendering and stage I pixel equality; all six city frames changed >99.9%; mean luminance fell 46–50 levels. No JS page errors. Forge return outside scroll pane and inside viewport at both sizes. Screenshot review: terrain no longer neon but high-value walls/plaza still discordant and tiny tufts too noisy. Added scoped material tint (preserves saturated roofs), reduced grain/tuft density, shared road-distance field cache and direct RGBA writes. Final visual and CI evidence pending. 49 off-road props total, verified with isolated JS, not physical device testing. Existing city layout remains too regular; characters and HUD not redesigned.

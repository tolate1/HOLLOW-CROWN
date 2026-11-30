# HOLLOW CROWN — Master Roadmap / AAA quality gates

Baseline 0.35. Direction: open-world medieval pixel-art RPG, not combat arenas. Scores below are source/prior-art estimates, not current screenshot certification. 8/10 is a per-component target; technical pass is not aesthetic approval.

## Audit
World 2/10 (four linked regions); exploration 2 (one cache); NPC life 0.5 (no neutral simulation); interiors 0; RPG progression 3; combat 5; enemy AI 4.5; character art 4.5; animation 4; architecture 6.5; nature 4.5; light/atmosphere 5; VFX 4.5; UI 5; audio N/A; world persistence 3.5; content 3. No AAA pass.

## Ordered work packages (dependencies first, do not jump to cosmetic passes)
| Order | Priority | Package | Acceptance gate |
|---|---|---|---|
| 01 | P0 | Spatial model, stable node/chunk IDs, coordinate transforms, deterministic terrain | Real connected routes; no unreachable transitions; repeatable seed; old save safe |
| 02 | P0 | Streaming, camera, collision, spatial index, bounded caches | Large traversal with bounded memory; desktop/mobile/WebKit frame timings; no visible seams |
| 03 | P0 | First 15 minutes: unarmed start, discovery, interaction, onboarding | Unassisted new-player run obtains gear without compulsory killing |
| 04 | P0 | Actual interiors, doors, rooms, furnishings, containers | Enter/exit multiple houses; unique IDs; persistent opened loot; no overlap or duplicate loot |
| 05 | P0 | Neutral inhabitants, jobs, daily routines, pathing | NPCs move/work/rest, interact, avoid walls; player can explore without automatic hostility |
| 06 | P0 | World response: witnesses, crime, local alarm, guard pursuit, factions | Observable causes; escape/de-escalate; persistent consequences; no omniscient NPCs |
| 07 | P0 | Robust save schema, migration, corruption/rollback tests, state budgets | Reload every location type; no duplicated loot/characters or progress loss |
| 08 | P1 | Inventory, equipment slots, armor, weapon classes, item rarity, loot economy | Equipment visibly changes player; meaningful tradeoffs, no free power from menu |
| 09 | P1 | Character art and locomotion: silhouette, directional walk/run, idle, transitions | Matched sprite sheets and live motion; no sliding; clear at phone resolution |
| 10 | P1 | Combat: input buffer, windup/recovery, impact, stamina if justified, weapon identity | Distinct moves, meaningful timing, collision and balance checks, controller/touch parity |
| 11 | P1 | Enemy variety, patrols, squad coordination, elites and bosses | Distinct counterplay; readable attacks; avoid simultaneous unavoidable hits |
| 12 | P1 | Trade, merchants, blacksmiths, shops, resource and gold sinks | Buy/sell with inventory, stock, prices and save integrity; measured economy |
| 13 | P1 | Skills, attributes, build variety, growth from nobody to regional threat | At least 3 viable playstyles, progression curves from actual sessions |
| 14 | P1 | World map, landmarks, discovery log, fast travel only when earned | Navigation without HUD spam; clear visited and unknown regions |
| 15 | P1 | Biomes, terrain, water, bridges, forests, ruins, roads, settlements | Authored identity and useful exploration, no cosmetic copy-paste |
| 16 | P1 | Quests/events, branching outcomes, inhabitants' stories | Multiple noncombat solutions and consequences; quest state persists |
| 17 | P1 | Settlements and kingdom-scale escalation, sieges, reputation | Reactive escalation, political geography; meaningful world state changes |
| 18 | P1 | Architectural composition, interior art, materials, prop grammar | Full-scene matched reference comparison, depth and silhouette coherence |
| 19 | P1 | Atmosphere, weather/daylight, layered lighting, shadows | Consistent legibility in every condition; no flat/overbright scene |
| 20 | P1 | VFX and audio, spatial cues, mix, music/ambience | Real recording, no clipping, readable timing; reduced-motion option |
| 21 | P1 | Premium UI, contextual controls, accessibility, touch/keyboard | 44px targets, safe areas, no overlap, readable typography, low HUD burden |
| 22 | P2 | Content expansion and balancing | Scale only after complete vertical slice; distinct regions/quests, not empty land |
| 23 | P2 | Optimization and release QA | Long real unassisted playthroughs, actual device matrix, measured p95 frame time, no blockers |

## Quality process
Every package: inspect exact HEAD; implement meaningful vertical slice; run unit/logic + actual browser fixtures; compare full gameplay captures against previous version and the original art target at equal scale; document failures and limits; no visual scores without actual images, no animation scores without motion. Freeze only after regression and evidence. A green CI does not imply AAA. Do not merge development without approval. Preserve old campaign during migration. Target minimum 8/10 in each major component, not average.

## 0.36 progress
Package 01 first slice: three deterministic traversable wilderness links between four settlement nodes, with stable IDs, bounded local tile cache, collision trees, route signage, actual travel and backtracking state. Still discrete maps, not seamless chunk streaming or huge content; next spatial/streaming slice then complete exploration vertical slice. No claim that package 01 is finished.

# 0.37 — Crossroads / P0 spatial graph
0.36 CI 46415854469 failed review22 and review32 due to hidden contextual interaction button included in 44px geometry checks; runtime and media passed. Corrected selectors to check visible controls only and added live visible interaction geometry/overlap checks in review37 at four sizes. New two bidirectional alternate routes, stable settlement/road IDs, normalized world coordinates, persistent discovery, branch gates, reachable terrain, no mandatory linear order. 4 settlements + 5 traversable links; still discrete maps, not chunk streaming. Exact syntax and 17/17 isolated mocked DOM checks passed. Browser results and actual appearance pending. Review36 pinned to exact historical baseline. No merge or AAA approval.

# 0.38 — World Streaming / P0 packages 01–02
0.37 CI 46417520980 passed all suites, review37 85 checks, legacy runtime p95 16.8ms (not new road benchmark). All five wilderness links expanded from 790×410 to 2430×940 world-unit bounds (~7.05x area), traversable route length 750→2390. Deterministic 128-unit chunks with unique object IDs, generation independent of traversal order, 72-chunk LRU and existing 192 terrain-tile cache; view queries and local collision queries replace whole-region object enumeration. Frame bounds and normalized world coordinates updated; migration of old road saves preserves normalized longitudinal progress, lateral offset if clear, otherwise centerline. Legacy settlement/campaign bounds unchanged. 33/33 isolated mocked DOM checks passed, max observed local candidates 1, chunk cache 16/72. New browser checks, four road frames per viewport and scene/readback metrics pending. Historical review37 pinned to 0.37. Still discrete settlement/wilderness transitions; wilderness largely empty, no full-world seamless streaming or physical-device verification. Next complete spatial transitions and unassisted traversal before package 03. No AAA approval or merge.

# 0.39 — Thresholds / P0 spatial transitions
Automatic directional plane crossing on real movement at all settlement and road gates, manual E/touch fallback retained. Crossing requires correct side and 24-unit total transverse corridor, no stationary or reverse activation, rejects attack/dodge/guard and nearby threats. Arrival offsets into collision-free interior, held physical keys preserved, cooldowns retained for automatic crossing. Branch road orientation still turns 90 degrees relative to settlement: player turns manually. No actual seamless compositing of adjacent maps. 20/20 isolated mocked DOM checks passed. New actual keyboard-frame tests and captures at four viewport sizes pending. 0.38 CI still in progress when checked. No AAA approval or merge. Next P0: verify actual traversal and address save/schema/first 15-minute experience rather than empty acreage.

# 0.40 — A humble beginning / P0 first exploration loop
0.38 full CI 46421075038 passed; 0.39 still running at check. New open-world chronicles begin with two locally aggressive bandits far from the starting point instead of nine always-hostile enemies. Two reachable authored exterior supplies (2 rations and 18 coins), original sword cache, persistent one-time collection, actual inventory healing action (+25 capped), weapon carrier uses cloth silhouette instead of automatic plate/shield. Old world saves and legacy campaign unchanged by design. 21/21 isolated mock checks passed; actual browser UI and art at four viewports pending. No neutral NPCs, interiors, full 15-minute unassisted playthrough, or actual armor system yet. Next P0 actual enterable village homes with persistent interior state. No AAA approval or merge.

# 0.41 — Behind closed doors / P0 interiors first slice
0.39 CI 46421656138 passed; 0.40 still in progress at initial check. Three village houses with deterministic exterior door identities, distinct room layouts, collision furniture, wall/floor pixel rendering, entry/exit and persistent one-time chests. First sword can be discovered indoors instead of exterior cache (shared acquisition flag); rations and coins independent. Outdoor foes/drops/contract stored while indoors, restored on exit; save/reload inside supported; legacy campaign and old 0.35 chronicles unchanged. 20/20 isolated mock logic tests passed, including flood-fill reachability, furniture collision, reload and duplication guards. Four-viewport real browser button tests/screenshots pending. No inhabitants, multiple rooms per building, crime/ownership or full AAA art review yet. Historical review40 pinned to 0.40. Next refine interiors and integrate NPC simulation. No merge or AAA approval.

# 0.42 — Village lives / P0 neutral NPC foundation
0.40 full CI 46422572873 passed; 0.41 still in progress at initial check. Three persistent neutral residents with names/professions, distinct cloth palettes, collision-validated routes from assigned houses to working locations, continuous movement along routes and a 240-second simulated day. Work 07:00–18:00, return home at night, occupy actual interior; clock advances during play including travel, freezes on pause, persists on reload. Contextual conversations offer world hints. First mock run 20/21 (pause clock normalization), corrected before commit; final 21/21. No automatic hostility or enemy-count inclusion; NPC combat/crime and physical work tasks not implemented, interior resident position static, no lighting changes yet. Four-viewport browser interaction and screenshots pending. Historical review41 pinned to 0.41. Next P0 ownership/witnesses and local law response. No AAA approval or merge.

# 0.43 — Law of the village / P0 property and witnesses
Three private chests explicitly identified as theft; free exterior loot unaffected. Actual same-location resident LOS and distance determine witnesses, furniture can block sight. Witnessed theft queues delayed 4-second report (abstract reporting, no physical messenger), +25 local fine; unseen theft records ownership violation but no automatic report. Neutral guard patrols, pursues only visible wanted player, searches last known position on lost sight, permits escape; fine persists across visits/reload and can be paid once at guard. No forced combat, guard attack, assault/civilian combat, reputation factions or restitution of items yet. 25/25 isolated logic tests passed; four-viewport browser checks and captures pending. 0.41 and 0.42 CI still running at initial check. Historical review42 pinned to 0.42. No merge or AAA approval. Next: actual law escalation, civilian reactions and save integrity.

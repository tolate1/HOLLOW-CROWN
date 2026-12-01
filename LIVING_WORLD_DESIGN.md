# Living World RPG — design direction (2026-12-01)
Status: proposed design / implementation backlog, not shipped gameplay. Baseline main b3ca56aab381fcd4eafcb4322d4e801c0154876e (0.14 Civic Ensembles). Preserve existing art, controls, combat, and save migration; do not mark any AAA gate passed on design alone.

## Pillars
A seeded medieval fantasy civilization that continues to evolve independently of the hero. Procedural geography, settlements, political institutions, history, NPC families, faiths, trade and starting biography. A free-form life RPG with roguelike world/hero variation and meaningful mortality; the original hostile conquest objective remains a possible route, not a mandatory default (proposed, needs design validation). Magic is a fantasy layer, not a historical authenticity claim.

## World generation and simulation
- Hierarchy: kingdom -> province -> settlement -> district -> plot -> structure. Persistent stable IDs. Versioned seed and independent named RNG streams for terrain, politics, families, economy and hero.
- Generate waterways, agricultural capacity, resource deposits, travel network and settlements before assigning institutions, population and supply chains. Validate connected paths, food sources, offices, suitable plots, trade links and viable spawn conditions. Local geometry must consume the same settlement plan as collisions/navigation; no visual-only doors or inaccessible workstations.
- Each kingdom has government rules (hereditary monarchy, elective monarchy, city council, etc.); king/emperor, duke/count/governor, mayor/burgomaster/village elder; appointable offices, courts, treasury, legitimacy, laws, tax and spending. Authority and jurisdiction distinct from personal wealth. Succession, diplomacy, treaties, disputes, faction alliances, war and migration.
- Autonomous institutions: churches/temples, monasteries, councils, noble houses, guilds, military orders, academies, criminal networks. Faith may be independent, allied, or opposed to rulers. Belief, religious holidays, charity, education, tithes, local laws, schisms, appointments.
- Economy: farms -> grain -> mills -> flour -> bakeries -> bread -> households; ore -> smelters -> metal -> smiths -> tools/weapons; other chains data-driven. Finite inventories, money, wages, transport lead times, market prices from stock/demand, taxes and expenses. A trade or job transfers real inventory and currency once; no duplicated payment. Harvest, seasons, shortages, business closures, new buildings, roads, refugees, unrest, recovery. Model households, job slots and institutional budgets.
- Near-player NPCs have routine, family, relationships, memories, ambition, occupation, inventory, reputation and accessible destinations. Distant regions use aggregated households and scheduled simulation, preserving persistent key actors. Daily ticks, weekly/monthly decisions; events generated from state, not independent random flavor. Causal event log. Catch-up deterministic and bounded; no unbounded per-frame full-world loops.

## Hero
Seeded origins: smith's child, orphan, runaway prisoner, bankrupt noble, novice monk, former mercenary, mage apprentice, merchant child, farmhand, foreign traveler, etc. Each biography has birthplace, family ties, literacy, skills, debts/obligations, contacts, starting possessions, legal status and opportunities. No compulsory starting weapon. No locked lifelong class; gain skill by practice, training, apprenticeship and study. Multiple skills interact; scarce time and opportunity costs prevent instant mastery.
Roguelike: new generated world/hero on new run; death ends current run by default (proposal); no mandatory permanent power inflation. Save/resume current run. Decide legacy/optional modes after testing.
Example career: apprentice -> journeyman -> master -> workshop owner -> guild officer. Separate skill proficiency, licenses, reputation, actual ownership and political office. Access gates can include tools, materials, mentor, literacy, guild standing, permission, wages or capital. Failures, quality and time affect output.

## Profession catalog (extensible families, not a promise of immediate individual minigames)
Craft: blacksmith, weaponsmith, armorer, jeweler, tailor, weaver, dyer, tanner, potter, cobbler, cooper, glassmaker, candle maker, rope maker, locksmith, fletcher.
Building: carpenter, mason, architect, roofer, surveyor, plasterer, brickmaker, road builder, shipwright.
Extraction: miner, quarry worker, woodcutter, charcoal burner, smelter, salt worker.
Agriculture: farmer, gardener, shepherd, herder, miller, stablehand, beekeeper, vintner, hunter, fisher, forester.
Food: baker, cook, butcher, brewer, cheesemaker, innkeeper.
Trade: merchant, peddler, caravan driver, money changer, lender, warehouse keeper, market inspector, sailor, ship captain.
Military: guard, soldier, archer, knight, mercenary, scout, quartermaster, commander, siege engineer.
Faith: acolyte, monk, priest, abbot, bishop, religious judge, pilgrim guide.
Learning/medicine: scribe, librarian, scholar, teacher, cartographer, physician, herbalist, apothecary, translator.
Fantasy: alchemist, mage, enchanter, diviner, necromancer, magical researcher.
Crime: thief, smuggler, fence, bandit, spy, criminal broker; abstract game mechanics only.
Government: clerk, bailiff, judge, advisor, diplomat, treasurer, council member, mayor, governor, ruler.
Culture/service: bard, musician, painter, actor, jester, servant, bathhouse worker, courier, gravedigger, laundress, ostler.
Each job uses a shared data contract: inputs, outputs, location, tools, schedule, skill tree, prerequisites, training, pay, contracts, quality, risks, legal and guild status. Individual active gameplay should be distinctive for the first validated career families; secondary professions can use the same simulation until polished. No decorative professions that produce no consequences.

## Contracts, organizations and property
Jobs/commissions are generated by real deficits, orders and institution budgets: grain transport, repairs, medicine, commissions, research, escort, public construction. Reserve payment/materials when necessary, handle cancellation/failure/death and prevent infinite money. Apprenticeships and guild ranks unlock recipes, suppliers, tools, contracts and privileges; rivals and guild politics.
Buy/rent/inherit plot or house, obtain permit as required, acquire timber/stone/labor, build foundation/walls/roof, furnish, assign workshop/storage/household. Hire builders if skills absent. Building footprint and navigation validated before placement; ownership is distinct from occupancy. Ongoing repairs, rent, tax, confiscation and sale. Town planning uses land use, rights, infrastructure and resource limits.
Libraries: books, literacy, research, rare manuscripts, teaching; no arbitrary universal unlock. Magic: learn from mentor/book/academy, resource cost, specialization, legal/faith consequences and meaningful interactions with nonmagic careers. Black market: trust and reputation, risk, actual goods, varying local legality, consequences via witnesses, guard/court simulation. Religion: temples can employ, shelter, educate, treat, collect offerings and influence laws.

## Emergence example
A failed harvest depletes stocks; bakeries seek grain, food prices rise, poor households struggle; church relief and mayoral subsidies spend finite reserves; duke can arrange imports or lower tolls; king can redirect reserves or fund a war. Player can profit lawfully by supplying food, repair infrastructure, serve as physician, investigate corruption, join politics, or leave. Outcome must depend on simulation and decisions, not a prewritten quest. Map and city visuals must reflect built/damaged/closed properties, migration and changing ownership.

## UI/art
Keep premium pixel-art goal and present complex simulation through readable diegetic interaction (not a wall of spreadsheet menus): city map, character sheet, journal, job board, trade panel, property planner, faction relations, court. Clear consequences and feedback. Keep art regression checks; landmarks are real institutions with state and entrances. New UI requires responsive and accessibility checks; preserve combat interface unless separately approved.

## Ordered implementation gates
P0 foundation: separate world simulation from rendering, seeded graph and stable IDs, save schema/version migrations, bounded ticks, invariant tests; maintain existing fixed-map combat as regression fixture.
P1 vertical slice: one kingdom, multiple provinces/settlements generated; connected routes, government officials with budgets; food and metal chains, daily ticks and simple contracts. Playable hero origin, work, train, buy/sell, survive; farmer/baker/blacksmith/merchant/guard as initial families. Connect physical workplaces to real city maps.
P2 NPC social graph, family, reputation, guild, law, ownership, plots, house/workshop construction and three-way civic politics. Accessible job board and career UI.
P3 expand governance, religion, education, magic and black market; court appointments and succession; meaningful event chains and player influence. Test role transitions, multi-faction interaction and competing budgets.
P4 world-scale logistics, war, migration, long histories and regional differences; profession expansion by data and unique interactions. Roguelike runs and optional legacy evaluated for balance.
P5 art, sound, motion, economy balancing and performance at each milestone (not deferred until end); preserve existing ongoing art roadmap. Design choices: first vertical slice small but systemic; no guarantee every medieval job is individually simulated at launch.

## Acceptance and benchmark
Seed equality and different-seed diversity; no duplicate IDs, orphan references or inaccessible jobs; connected maps; conservation accounting for goods/currency with explicit sources/sinks; no negative stock, double contract pay, duplicate plot ownership, invalid office, impossible succession. Repeatable save/reload and long-run simulation without player; test shortage/recovery, trade, profession, guild, property, authority/faith conflict, NPC death and succession. Verify actual rendered states and interactions on supported viewports, capture screenshots and motion; compare with previous build and art reference. Performance measure on real devices, not assumed. Per-component strict 0–10, min 8 each, target 9–10; N/A if untested. This document supplies no runtime or visual evidence and no quality scores.

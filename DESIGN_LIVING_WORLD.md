# HOLLOW CROWN — Living Medieval World / canonical direction 0.87
## Product pillar
A seeded, persistent medieval sandbox roguelike. The protagonist is one inhabitant, not the center of the simulation. No forced extermination objective; conquest is one possible path. Existing authored world is a compatibility fixture, not final procedural geography.
## P0 foundation
- Versioned deterministic seed streams, stable entity IDs, bounded simulation, validated transactional saves, old saves preserved.
- Generate terrain, water, resources, roads, settlements, political borders from seed; validate reachable routes and building interiors. A world graph must support multiple kingdoms, provinces, towns, villages, travel and streaming chunks.
- Origins, aptitudes (not locked classes), background relationships with actual named inhabitants, differentiated starting equipment/resources and legal status. Explicit permadeath mode with memorial, no resurrection via backup; maintain legacy save compatibility.
## P1 society and sovereignty
- Kingdom / monarch -> province / governor -> city council or mayor; village elder, feudal lord. Each institution has treasury, jurisdiction, policies, legitimacy, succession, factions, army and clergy relations. Titles can be acquired by player through appointment, election where culturally appropriate, inheritance, conquest or usurpation; authority grants actual budget and policy tools, not passive bonuses.
- Tax policies, imports/exports, grain stock, wages, price elasticity, housing, roads, public works, garrisons, famine, migration, wars, trade embargoes. Resource conservation and capped daily ticks; scarce supplies affect market and households.
- Churches, monasteries, temples, religious orders, clergy, rituals, pilgrimages, charity, education, tithes, persecution and schisms as simulated fictional institutions. Church influence separate from state; theological diversity determined by setting. Magic rare, institutionally regulated or illicit by regional law; libraries, manuscripts, apprenticeships, magical schools and research.
- Population: households, kinship, marriages, apprentices, patrons, debts, rivalries, reputation, injuries/death, succession, local/offscreen schedule; actual agents linked to workplaces and property.
## P1 careers and progression
- Open skill tree by practice, training and books. Jobs: farming (farmer, herder, shepherd, beekeeper, miller, fisher, hunter, woodcutter), extraction (miner, quarryman, charcoal burner), craft (smith, armorer, weaponsmith, carpenter, mason, potter, tanner, tailor, weaver, shoemaker, glassmaker, jeweler, brewer, baker, cook), services (innkeeper, stablehand, carrier, sailor, merchant, banker, moneylender, barber-surgeon, herbalist, physician, midwife), knowledge (scribe, librarian, scholar, teacher, cartographer, alchemist, mage), religion (acolyte, priest, monk, abbess, bishop), law and military (guard, bailiff, soldier, archer, officer, knight, mercenary, judge), civic (clerk, steward, mayor, governor, court official, ruler), illicit (smuggler, thief, fence, black-market dealer, outlaw). Roles are culture/era appropriate; no universal profession availability.
- Each profession must define inputs, tools, workplace, skill prerequisites, mentor, work contract/order, time, wage, output, failure and quality; XP only for completed meaningful work; no repeat exploit. Multi-profession specialization, guild rank, masterwork and apprentices.
- Guilds own workshops, reputation, training, price rules, contracts, entry requirements and political influence. Orders arise from economic demand and NPC needs; no infinite resource faucets.
## P1 property and construction
- Parcels, surveyed boundaries, legal title/lease, ownership, taxes, financing, inheritance. Purchase land with local law and funds; zoning/permission in cities. Build modular walls/roof/floors, required materials and labor; skill-gated masonry/carpentry, hire NPCs as alternative. House/workshop/farm/storehouse/shop/inn/estate. Shared collision and path validation; persistent modifications with stable IDs. Furnishing, locks, storage, rental, repair, fire, insurance/debt where appropriate. No placement blocking public access.
## P2 emergent world evolution
- Daily economic and social updates; seasonal production and weather; rulers decide budgets; wars and treaties alter routes and markets; demographic change, disasters, plague, famine, reconstruction and institutional succession. Events cause grounded quest orders (escort, delivery, construction, cure, research, diplomacy), not random text.
- Black market has actual merchants, stock, supply risk, stolen-goods provenance, law enforcement and trust. Player choices affect local economy/politics/faith; consequences propagate through trade and personal ties.
## Delivery gates
1. Seed and initial society kernel (0.87); physical geography still fixed.
2. Daily supply/treasury accounting and market connection, actionable work contracts + XP.
3. Seeded world graph and collision-aware spatial generation; save migration and permadeath.
4. Actual NPC roles/relationships and institutions, politics, religion, guilds.
5. Property/construction and career expansion, emergent events.
6. Visual quality pass on generated worlds and characters, performance, long-horizon simulation, no regression. Strict per-component AAA benchmark >=8/10; untested N/A; real screenshot/video and reference comparison.
## 0.87 limitations
Generated names, titles, origin, aptitude, contact descriptor and abstract settlements/stock/treasuries are persisted and displayed; start resources differ. Daily grain and treasury accounting runs in seeded saves. Fixed physical map, static ruler names, no policy AI, no real jobs/XP advancement, no actual contact mechanics, no land purchase, construction, religion or magic yet. Legacy open-world mode retained for regression tests. No claims of completed procedural map or AAA quality.

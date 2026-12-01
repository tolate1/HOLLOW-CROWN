# HOLLOW CROWN — генеральный roadmap после 0.25
Статус: рабочий план, не обещание срока и не подтверждение готовности. Цель: свободная средневековая fantasy RPG-roguelike, автономный мир, визуальная целостность AAA. Источник истины main, история без force push. Сохранить существующий бой и оригинальные художественные решения до сравнительного аудита.

## P0 — обязательный переход от хроники к игре (0.26–0.30, ориентиры)
- 0.26: единая модель времени, состояние героя и позиция в сохранении, новый игровой вход из меню; совместимость старых сейвов. Проверить естественный старт, без тестового капитала.
- 0.27: физические районы, входы, интерьеры, навигация, загрузка соседних районов, здания разных уровней, казна, замок, суд, церковь, рынок, трактир. Геометрия и коллизии из одного источника.
- 0.28: NPC ходят между домом/работой/церковью, смены, разговоры у рабочих мест, сон. Локальная детализация и дальняя агрегированная симуляция, без двойного учёта.
- 0.29: активные циклы уборки, земледелия, кузнечного дела, торговли и охраны; инструменты, задания, время и качество. Одна смена не должна платить дважды.
- 0.30: связать существующий бой с новым миром, инвентарь, экипировку, здоровье, смерть и конец забега; сохранение/загрузка и реальный игровой маршрут от начала до результата. Не удалять старый режим, пока регрессия не пройдена.
Критерий P0: реальные скриншоты и видео полного 30-минутного маршрута без отладочного редактирования, доступные двери и NPC, отсутствие софтлоков, регрессии боя и сохранений. Это важнее добавления ещё десятков экранов.

## P1 — общество и власть
- Государственная карьера: советник, мэр, областной наместник, министр, король; правовые полномочия, назначения, выборы, отзыв, наследование, династии. Отделить деньги государства от личных.
- Население: индивидуальные семьи, браки, наследование, родословные, жильё и миграция, реальные рабочие места; раздельный бюджет, без дублирования агрегированного производства.
- Право: аресты, полноценные суды, показания, апелляции, тюрьмы, адвокат и судья; наказания и долги, залоги, банкротство; законы зависят от юрисдикции.
- Религия: разные культы, обряды, монастыри, благотворительность, церковные ранги, религиозные конфликты и политика; магические школы, исследования, лицензии, практические заклинания.
- Критерий: герой способен пройти легальную карьеру с низов, NPC могут сменить правителя без участия героя; средства, полномочия, наследование и причины решений проверяемы.

## P2 — экономика, война и цивилизация
- Владение и аренда складов, транспорт, лошади, караваны, контракты, физическая доставка, страховка, спрос, инфляция и монетный двор; собственные бюджеты предприятий, персонал, сырьё, готовая продукция.
- Производства: сельское хозяйство, лес, камень, шахты, мельницы, хлеб, кузницы, одежда, ремесло, корабли; лицензии, качество, ремонт, развитие технологий.
- Военная система: гарнизоны, рекрутирование, снабжение, воинские профессии, армии, договоры, осады, смена границ, восстановление городов. Бой связан с экономикой.
- Градостроительство: дороги, стены, кварталы, жильё, санитария, общественные сооружения, многоступенчатые улучшения, пожары и восстановление.
- Критерий: многолетняя автономная симуляция нескольких семян, отсутствие отрицательных остатков, воспроизводимые кризисы, войны и восстановление, отсутствие бесконечной денежной петли.

## P3 — контент и ролевая свобода
- Профессии: земледелие/животноводство, добыча, строительство, ремесло, еда, медицина, образование, религия, торговля, транспорт, управление, военные, искусство, услуги, уборка, теневые занятия. Общая схема профессии: место, инструмент, навык, время, оплата, продукт, риск, доступ, продвижение. Уникальные активные циклы для основных семейств; не обещать отдельную мини-игру каждой профессии.
- Герой: разные происхождения, связи, личные цели, навыки без жёсткого класса, отношения, спутники, семья и наследство, смерть и новый забег.
- Сюжеты из состояния мира: контракты, дефициты, политика, семья, войны; история, хроника, путешествия, биомы и сезонность.
- Критерий: реальные прохождения от бедного старта до устойчивого ремесла, бизнеса, власти и приключений; выборы имеют последствия; баланс проверяется без подготовленных ресурсов.

## P4 — AAA art / UX / audio / performance (не откладывать на конец)
- В каждой итерации сравнивать реальные кадры с референсом и прошлой версией: композиция, архитектура, материалы, освещение, текстуры, персонажи, анимации, эффекты, частицы, читаемость HUD и интерфейса.
- Развивать единую художественную грамматику, не заменять игровые кадры схемами или генеративными референсами. Интерьеры, двери, крыши, окклюзия, погодные эффекты, звук профессий, музыка и атмосфера.
- Тестировать desktop, три мобильных размера, управление, производительность, память, длительную сессию, сохранения и звук; реальные скриншоты/видео. Автотесты CI обязательны.
- AAA gate: каждый применимый компонент >=8/10, цель 9–10; N/A для непроверенного. Ни модельные тесты, ни объём функционала не компенсируют плохую графику. При блокере не объявлять готовность.
- Release gates: alpha — P0, beta — P1/P2 и базовые карьеры P3, release candidate — P3/P4 и реальные тесты. Номера версий ориентировочны, порядок может меняться по результатам аудита.

## Контроль P0 после 0.26
- [x] Сохранение позиции героя и миграция версии 12 на уровне модели.
- [x] Новый вход в альфа-режим из меню и вкладки хроники (код, синтаксис).
- [x] 24 естественных старта по 14 дней в автоматической модели без тестового капитала.
- [ ] Реальный запуск интерфейса, проверка localStorage, скриншоты, видео и полноценный игровой тест.
- [ ] Единое время внутри дня, интерьеры, активные профессии, автономное перемещение NPC и соединение с боем.

## Контроль P0 после 0.27
- [x] Интерьеры общественных и собственных завершённых зданий на уровне модели и схематического SVG.
- [x] Коллизии мебели, сохранение позиции, вход/выход и контекстные действия.
- [ ] Проверка полного цикла покупки/строительства/входа в частный дом и мастерскую, браузерный тест.
- [ ] Индивидуальная геометрия, художественная проработка и объединение с основным миром.
- [ ] NPC в интерьерах и единый суточный цикл.

## Контроль P0 после 0.28
- [x] Четыре периода суток, сохранение периода и один дневной экономический тик при переходе ночи.
- [x] Детерминированные назначения NPC и маршруты, код анимации перемещения между периодами.
- [x] Частные дома и кузницы: полный цикл покупки, строительства, входа, использования и сохранения (с подготовленным капиталом).
- [ ] Реальные браузерные проверки анимаций, индивидуальные интерьеры и посещение их NPC.
- [ ] 0.29: активные циклы профессий, инструменты, задания, время и качество. 0.30: объединение с боем и конец забега.

## Контроль P0 после 0.29
- [x] Восемь активных оплачиваемых профессий: перемещение, задания, время, качество, износ инструмента, возврат за оплатой.
- [x] Сохранение прогресса, отмена/истечение смены, отсутствие двойной выплаты.
- [ ] Уникальные физические мини-игры, постоянные инструменты, полный браузерный тест и визуальное качество.
- [ ] 0.30: связать бой, экипировку, здоровье, смерть и конец забега. Не удалять старый режим до регрессии.

- [x] Браузерный сценарий QA и CI добавлены в репозиторий (результат запуска ещё не подтверждён).

## Контроль P0 после 0.30a
- [x] Общие здоровье, усталость, навыки и деньги мирной жизни и новых тактических столкновений.
- [x] Экипировка, материалы, износ, ремонт, смерть и конец забега на уровне модели.
- [x] Реальный Chromium для 0.29: 4 разрешения, рабочая смена и localStorage; скриншоты сохранены (художественный аудит не проведён).
- [ ] 0.30a: реальный браузерный тест тактических столкновений, визуальный и звуковой аудит.
- [ ] Объединение оригинального real-time боя, геометрии, экипировки и мира; не удалять оригинальный режим до регрессии. P0 не закрыт.

- [x] Проверки разрушения оружия, щита, учебного поражения и отступления.
- [ ] Баланс естественного старта: 1 из 7 проверенных невооружённых легальных героев не получил первый посох за 14 дней; исправить доступность без искусственного капитала.

## Контроль P0 после 0.30b
- [x] Переход к оригинальному Canvas-бою из столкновения хроники и возврат результата на уровне модели.
- [x] Сохранение боевого сеанса и проверка одноразовой оплаты, здоровья, износа, гибели и отступления.
- [ ] Реальная браузерная проверка моста, совпадение геометрии процедурного района с боевой сценой, полноценный визуальный аудит.

## 0.31 — базовый инвентарь
Inventory capacity, equipment quality, loot, resale and expanded types. 1998 new and 3373 regression model assertions passed. Browser verification pending; multiple copies per type, unique item instances, actual enemy inventories, cargo weight, balance and artistic review remain open.

## 0.32 — Гарнизоны и военная служба
Named local garrisons, bounded budgets, supplies, service ranks and guard/patrol credit. 4330 new model checks and 1998 inventory regression checks passed; 0.31 browser CI passed. 0.32 browser CI pending. Military campaigns, officers with command powers and territorial war remain open. Next 0.33: actual civil appointment/authority and limited public budgets, with permissions and succession audit.

## 0.33a — municipal office (development branch)
Schema 18 adds appointment of elected councillor as acting mayor/elder, real ruler ID substitution and restoration on dismissal, finite municipal budget, reserve, four public measures, paid administrative shift and term expiry. 928 local JS assertions passed on prepared candidates, eight actual elections, 32 decisions, 8 wages, 8 term expiries. previous native client host dual-schema and menus added; integration CI pending, native editor not run on this branch. No provincial/royal succession or natural career balance verified. Separate branch prevents parallel licensed previous native client builds.

## Godot migration G0.1
Godot is the sole active native engine. Retain the tested v17/v18 rules, C# core, original pixel assets and original real-time combat kernel. First gate: actual Godot compilation, map/district/interior, action menus, save/load, combat and rendered evidence. No AAA approval until native evidence is verified.

## 0.34a — Наместник области
Schema 19: promotion after 3 actual municipal measures and a completed/resigned local office, capital hall and reputation/skill requirements; 30-day mandate, replacement/restoration of provincial ruler, 15-coin grants, six-bread direct-road transfers, sanitation investments, paid administrative shift, budget reserve, daily limit and jurisdiction. NPC weekly grants to needy towns added; four additional poor-town fixtures each triggered an autonomous ten-coin grant. 930 local model checks passed, 6 promotions and expiries; prepared candidate fixtures, natural progression unverified. Godot menu and schema migration integrated; native QA pending. Appointment of local NPC heads, royal power, dynasty and territorial conflict remain open.

## 0.34b — delegated town leaders
Schema 20: governor appoints a named adult resident for 21 days, 5-coin provincial cost, local jurisdiction and daily limits. Loyalty depends on relations, ambition, grants, public discontent and local finances. Autonomous five-day policy decisions use local treasury and goods, with reserves; low loyalty causes resignation, dismissal increases grievances, expiry restores prior ruler. Municipal player appointment is blocked while delegated mandate is active. Godot menu, backwards migration and combat retention integrated. Six seeded career/policy/succession scenarios added; CI results pending. Named officials are administrative representations of residents, not yet separate daily NPC job schedules. Full political competition, royal power, dynasties remain pending.

## 0.35a — Crown
Schema 21 adds council-recognized monarchy after actual regional decisions and completed/retired mandate, palace access, royal tax (5–20%, one point per decree), law regimes with grievance effects, provincial grants, food relief, royal administrative wage, legitimacy and deposition/abdication. Historical mint authority checked against reign dates; NPC automatic tax changes suppressed in the player kingdom. Four prepared career/mint/succession scenarios added; CI pending. No claim of natural progression balance or AAA quality. Named governor appointment, richer laws, diplomacy and hereditary succession remain next.

## 0.35a QA recovery
Local Node 22.16.0 reproduced the existing 0.34b bundle from GitHub artifact 15490407889: 696 checks passed (6 appointments, 6 policies, 2 dismissals, 2 resignations, 2 expiries). Verified world36.js and changed world18.js against Git blob hashes before running the royal test. Fixed conserved fixture funding and ore availability; 1380 local checks passed in 4 royal scenarios including old/new mint authority, abdication and deposition. GitHub prior failed jobs expose no steps and log endpoint returned 404, so infrastructure root cause unconfirmed. Always upload simulation diagnostic log on future runs. Godot native QA for 0.35a still required.

## 0.35b — Court and governors
Schema 22: king appoints named adult provincial-capital residents for 35 days, jurisdiction and one-decree-per-day limits, 12-coin transfer to province and reserve, loyalty, two agendas (relief/order), autonomous weekly budget decisions, dismissal, resignation, expiry and death. Mandates survive abdication, disallow player governor appointment while active, suppress duplicate legacy NPC regional grants. 1355 local Node checks passed in 4 prepared career scenarios, including 4 appointments, 4 autonomous security decisions and 4 different mandate endings. Godot host/menu and save migration integrated; CI pending. Natural progression and graphical QA unverified. Next: deeper royal politics, marriage/family, succession, dynasties.

## 0.36a — Families and inheritance
Schema 23: reciprocal adult marriages, explicit parents for children, close-kin exclusion, church marriage at trust 30 with 6-coin fee, household assistance, NPC monthly matchmaking, births gated by spouse/health/food and cooldown, widowhood and conserved monetary inheritance on actual deaths. Four prepared worlds completed 900 local checks, 23 births (4 hero children), 4 hero and 4 NPC marriages, 4 NPC household transfers and 4 hero bequests; previous 90-day single scenario also passed. Local tested source hashes match Git blobs (world19 whitespace-only normalization). Existing household pairings inferred at migration, not historical evidence. Hero estate preserves funds equal to outstanding debt; no land, asset or player identity transfer yet. Godot family menu, schema migration and combat retention integrated; CI pending. Next: family economic cohabitation, adulthood and property transfer, dynastic succession; no AAA approval.

## Новый генеральный план
ROADMAP_1.0.md — активный 30-этапный порядок и критерии. 2026-12-01 baseline: 0.34b visual 2.6/10, 0.36a model 900 local checks, source hashes matched. Actual 1920x1080 capture was 1728x1080; add strict PNG validation and expand/fullscreen configuration. CI still blocked until rerun. See review/2026-12-01-baseline/benchmark.json.

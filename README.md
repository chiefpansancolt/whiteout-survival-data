# whiteout-survival-data

<div align="center">
  <h3>A comprehensive, fully-typed dataset for Whiteout Survival</h3>
  <p>Structured JSON data, image assets, and a chainable query builder API for heroes, buildings, research, pets, and more.</p>

![GitHub Release](https://img.shields.io/github/v/release/chiefpansancolt/whiteout-survival-data?style=flat-square)

</div>

> ⚠️ **Work in progress.** This package has not had a first release yet. The data is still being
> collected, so some of it is missing or not 100% complete, some fields are placeholders, and some
> values may be wrong. The API can also change without notice. If you have data that is missing, you
> are welcome to share it through an issue or a pull request (see [Contributing](#contributing)).
> Otherwise, please wait while the data is gathered. Treat everything here as unstable until the
> first tagged release. See [Known Gaps](#known-gaps) for what is missing.

---

## Installation

The package needs Node 24 or later.

```bash
npm install whiteout-survival-data
# or
pnpm add whiteout-survival-data
```

---

## Quick Start

Every module exports a **factory function** that returns a chainable query builder.

```ts
import { buildings } from "whiteout-survival-data";

const furnace = buildings().findByName("Furnace");
furnace?.levels.find((l) => l.label === "FC 10");
```

---

## How It Works

All standard modules follow the same **query builder pattern** built on a shared `QueryBase<T>`
class:

```ts
factory() // Start with all data
  .filterMethod() // Chain filters (returns new query)
  .sortMethod() // Chain sorts (returns new query)
  .terminalMethod(); // Get results
```

### Terminal Methods

Every query builder provides these 6 terminal methods:

| Method              | Returns          | Description                           |
| ------------------- | ---------------- | ------------------------------------- |
| `.get()`            | `T[]`            | All results as an array               |
| `.first()`          | `T \| undefined` | First result                          |
| `.find(id)`         | `T \| undefined` | Find by exact ID                      |
| `.findByName(name)` | `T \| undefined` | Find by name (case-insensitive)       |
| `.search(query)`    | `T[]`            | Partial name match (case-insensitive) |
| `.count()`          | `number`         | Number of results                     |

---

## Modules

Each module has its own README with usage examples, the query methods, the shape of the data, and
notes on where the data came from. The counts below are the number of entries each factory returns.

### Buildings and city

| Factory                   | Entries | Description                                                                   | Details                                                  |
| ------------------------- | ------- | ----------------------------------------------------------------------------- | -------------------------------------------------------- |
| `buildings()`             | 30      | Every building with its per-level cost, build time, power, and requirements   | [README](src/modules/buildings/README.md)                |
| `facilities()`            | 10      | Buildings that have no upgrade levels                                         | [README](src/modules/facilities/README.md)               |
| `fireCrystalTable()`      | 8       | Fire Crystals and Refined Fire Crystals each building needs for FC 1 to FC 10 | [README](src/modules/fire-crystal-table/README.md)       |
| `fireCrystalLevels()`     | 10      | FC 1 to FC 10 level badge icons                                               | [README](src/modules/fire-crystal-table/README.md)       |
| `fireCrystalShardTable()` | 9       | Fire Crystal Shards and Refined Fire Crystals for T11 and T12 troop research  | [README](src/modules/fire-crystal-shard-table/README.md) |
| `lumberCamp()`            | 10      | Daybreak Island Lumber Camp upgrade table                                     | [README](src/modules/daybreak-island/README.md)          |
| `treeOfLife()`            | 10      | Daybreak Island Tree of Life upgrade table                                    | [README](src/modules/daybreak-island/README.md)          |
| `decoration()`            | 126     | Daybreak Island decorations                                                   | [README](src/modules/daybreak-island/README.md)          |

### Heroes and experts

| Factory                    | Entries | Description                                                                     | Details                                                   |
| -------------------------- | ------- | ------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `heroes()`                 | 65      | Heroes with stats, skills, shard costs, levels, and exclusive weapons           | [README](src/modules/heroes/README.md)                    |
| `heroWidgets()`            | 10      | Widgets that each exclusive weapon level costs                                  | [README](src/modules/hero-widgets/README.md)              |
| `heroGearEnhancement()`    | 100     | Hero gear enhancement levels 1 to 100                                           | [README](src/modules/hero-gear-enhancement/README.md)     |
| `heroGearEmpowerment()`    | 100     | Hero gear empowerment levels 1 to 100                                           | [README](src/modules/hero-gear-empowerment/README.md)     |
| `heroGearMasteryForging()` | 84      | Hero gear mastery forging rows                                                  | [README](src/modules/hero-gear-mastery-forging/README.md) |
| `heroGearSlots()`          | 4       | The four Hero Gear slots with an icon for each troop type                       | [README](src/modules/hero-gear-slots/README.md)           |
| `heroGearStats()`          | 12      | Hero gear stats per slot, troop type, and level                                 | [README](src/modules/hero-gear-stats/README.md)           |
| `experts()`                | 11      | Dawn Academy experts with skills, talents, and affinity levels                  | [README](src/modules/experts/README.md)                   |
| `expertRelationships()`    | 11      | Expert relationship statuses by affinity level                                  | [README](src/modules/experts/README.md)                   |
| `unreleasedExperts()`      | 0       | Experts that are announced and not released: name, icon, and unlock requirement | [README](src/modules/experts/README.md)                   |
| `pets()`                   | 14      | Beast Cage pets with skills and level tables                                    | [README](src/modules/pets/README.md)                      |

### Gear, troops, and research

| Factory                 | Entries | Description                                                          | Details                                               |
| ----------------------- | ------- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| `chiefGearSlots()`      | 6       | Chief Gear equip slots                                               | [README](src/modules/chief-gear/README.md)            |
| `chiefGear()`           | 150     | Chief Gear upgrade table                                             | [README](src/modules/chief-gear/README.md)            |
| `chiefGearSetBonuses()` | 14      | The set bonus of each Chief Gear tier, with `chiefGearSetBonus()`    | [README](src/modules/chief-gear/README.md)            |
| `chiefCharmSlots()`     | 3       | Chief Charm slots by troop type                                      | [README](src/modules/chief-charm/README.md)           |
| `chiefCharm()`          | 75      | Chief Charm upgrade table                                            | [README](src/modules/chief-charm/README.md)           |
| `chiefGearConverter()`  | 7       | Chief Gear material exchange rates                                   | [README](src/modules/chief-gear-converter/README.md)  |
| `chiefCharmConverter()` | 4       | Chief Charm material exchange rates                                  | [README](src/modules/chief-charm-converter/README.md) |
| `troops()`              | 3       | Troop tiers with cost, training time, power, and unlock requirements | [README](src/modules/troops/README.md)                |
| `research()`            | 290     | Research Center tech tree                                            | [README](src/modules/research/README.md)              |
| `researchTree()`        | 7       | Positions and links of the Research tech tree tabs                   | [README](src/modules/research-tree/README.md)         |

### Alliance

| Factory              | Entries | Description                           | Details                                            |
| -------------------- | ------- | ------------------------------------- | -------------------------------------------------- |
| `allianceBanner()`   | 37      | Alliance territory banner build costs | [README](src/modules/alliance/territory/README.md) |
| `allianceTech()`     | 59      | Alliance technology tree              | [README](src/modules/alliance/tech/README.md)      |
| `allianceFacility()` | 8       | Map-based alliance facilities         | [README](src/modules/alliance/facility/README.md)  |
| `allianceFortress()` | 17      | Castle, strongholds, and fortresses   | [README](src/modules/alliance/fortress/README.md)  |
| `alliancePrestige()` | 6       | Prestige buildings and their bonuses  | [README](src/modules/alliance/prestige/README.md)  |

### Events, items, and account

| Factory                     | Entries | Description                                                                                                | Details                                                  |
| --------------------------- | ------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `events()`                  | 65      | Game events with scoring, rewards, and tips                                                                | [README](src/modules/events/README.md)                   |
| `eventBuff()`               | 14      | Buff sources that apply in each game mode                                                                  | [README](src/modules/event-buff/README.md)               |
| `items()`                   | 520     | Item catalog with icons and sources                                                                        | [README](src/modules/items/README.md)                    |
| `wishShop()`                | 10      | Wish Shop sections: one for each entertainment building and the General Shop, with sigil prices and limits | [README](src/modules/wish-shop/README.md)                |
| `developmentIndexRewards()` | 6       | Development Index reward tiers, with `atIndex()` to find the tier of an index                              | [README](src/modules/wish-shop/README.md)                |
| `wishes()`                  | 16      | The 16 wishes, with the task, the unlock, and the rewards of each                                          | [README](src/modules/wish-shop/README.md)                |
| `skins()`                   | 247     | Cosmetic skins                                                                                             | [README](src/modules/skins/README.md)                    |
| `serverTimeline()`          | 33      | Server age timeline of unlocks, with `serverAge()` and `serverTimelineStatus()`                            | [README](src/modules/server-timeline/README.md)          |
| `chiefOrders()`             | 9       | The Chief Orders, with the three that replace others at Fire Crystal 1                                     | [README](src/modules/chief-orders/README.md)             |
| `castleAppointments()`      | 8       | Castle positions and the buffs they give                                                                   | [README](src/modules/castle-appointments/README.md)      |
| `presidentSkills()`         | 9       | The President's skills: global perks, Receive Tribute, and the skills that act on a Chief                  | [README](src/modules/president-skills/README.md)         |
| `dailies()`                 | 15      | Default daily tasks: the steps of a daily routine                                                          | [README](src/modules/dailies/README.md)                  |
| `dailyMissions()`           | 21      | The in-game Daily Missions, with the task and rewards of each, and the activeness                          | [README](src/modules/daily-missions/README.md)           |
| `collectionRewardLevels()`  | 51      | The collection levels, with the medallion and the rewards of each, and the medallion buffs                 | [README](src/modules/collection-reward-levels/README.md) |
| `tundraAlbum()`             | 15      | Tundra Album albums, with the puzzles, pieces, rewards, and buff of each                                   | [README](src/modules/tundra-album/README.md)             |
| `vip()`                     | 12      | VIP 1 to 12 progression                                                                                    | [README](src/modules/vip/README.md)                      |
| `vipSignInRewards()`        | 5       | VIP points of the daily sign-in by streak day, with `vipSignInPoints()`                                    | [README](src/modules/vip/README.md#daily-sign-in-streak) |

## Calculators

The calculators are plain functions built on the modules above. Each takes a goal object and returns
the resources, time, power, and event points for the plan. The
[calculators overview](src/modules/calculators/README.md) explains the shared conventions, and each
calculator has its own guide.

| Function                      | What it calculates                                                 | Details                                                    |
| ----------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| `calculateSvs()`              | State of Power score by day, phase, and event                      | [Guide](src/modules/calculators/docs/svs.md)               |
| `calculateBuffs()`            | Speed boosts and other buffs by stat, with every source            | [Guide](src/modules/calculators/docs/buffs.md)             |
| `calculateBeasts()`           | Beasts or Polar Terrors that stamina pays for, with event points   | [Guide](src/modules/calculators/docs/beasts.md)            |
| `calculateAllianceShowdown()` | Alliance Showdown score, with the Dawn Hymn bonus                  | [Guide](src/modules/calculators/docs/alliance-showdown.md) |
| `calculateKingOfIcefield()`   | King of Icefield score                                             | [Guide](src/modules/calculators/docs/king-of-icefield.md)  |
| `calculateHallOfChief()`      | Hall of Chief score                                                | [Guide](src/modules/calculators/docs/hall-of-chief.md)     |
| `calculateChiefGear()`        | Materials, score, power, and event points for Chief Gear upgrades  | [Guide](src/modules/calculators/docs/chief-gear.md)        |
| `calculateChiefCharm()`       | Materials, score, power, and event points for Chief Charm upgrades | [Guide](src/modules/calculators/docs/chief-charm.md)       |
| `calculateTroops()`           | Troops, resources, and time for training and promotion             | [Guide](src/modules/calculators/docs/troops.md)            |
| `calculateResearch()`         | Resources, time, and power for research goals                      | [Guide](src/modules/calculators/docs/research.md)          |
| `calculatePets()`             | Pet food, items, stat gains, and event points for leveling pets    | [Guide](src/modules/calculators/docs/pets.md)              |
| `calculateExperts()`          | Books of Knowledge, sigils, EXP, and affinity for experts          | [Guide](src/modules/calculators/docs/experts.md)           |
| `calculateBuildings()`        | Resources, time, power, and event points for building upgrades     | [Guide](src/modules/calculators/docs/buildings.md)         |
| `calculateHeroGear()`         | Resources, power, stats, and event points for one hero gear piece  | [Guide](src/modules/calculators/docs/hero-gear.md)         |
| `calculateHeroUpgrade()`      | Shards, skill manuals, and Widgets for one hero                    | [Guide](src/modules/calculators/docs/hero-upgrade.md)      |
| `calculateWishSigils()`       | Wish Sigils each day and week, minimum and maximum                 | [Guide](src/modules/calculators/docs/wish-sigils.md)       |

---

## Raw Data Access

JSON data files can be imported directly, without importing the JS/TS package:

```ts
import buildings from "whiteout-survival-data/data/chief/buildings.json";
```

---

## Change Log

Check out the [Change Log](CHANGELOG.md) for new breaking changes, features, and bug fixes per
release of a new version.

---

## Known Gaps

This is what the data does not hold yet. Each module README gives the detail.

- **Events.** 15 of the 65 events have no `schedule`. Only 1 of the 9 expert extra tier thresholds
  is known. The Hall of Chief ranking lists only the first ranks, and its hero shard rewards have no
  amount. See [Events](src/modules/events/README.md).
- **Heroes.** The 36 heroes of Generations 6 to 17 have a level `power` of 0 at every level, and the
  39 heroes of Generations 5 to 17 have a shard `power` of 0. Stars 4 and 5 of Generation 5 are not
  read. The Talent of Jeronimo and Natalia has no star requirement and no power gain. See
  [Heroes](src/modules/heroes/README.md).
- **Experts.** Justus has no power on his affinity levels and no power on his skills. See
  [Experts](src/modules/experts/README.md).
- **Items.** The Gift Strength in Unity has no icon. See [Items](src/modules/items/README.md).
- **Skins.** The 39 newest skins have no `img`. See [Skins](src/modules/skins/README.md).
- **Facilities.** The Monument has no `img` and no `unlockFurnaceLevel`. See
  [Facilities](src/modules/facilities/README.md).
- **Buildings.** Eleven of the twelve entertainment buildings have no `img`. See
  [Buildings](src/modules/buildings/README.md).
- **Alliance prestige buildings.** The tiers of five of the six buildings are numbered, because
  their names are not known, and the cost to build one is not stored. See
  [Alliance Prestige Buildings](src/modules/alliance/prestige/README.md).
- **Tundra Album.** Only 14 of the 16 albums are in. See
  [Tundra Album](src/modules/tundra-album/README.md).
- **Daily tasks.** The missions in `dailyMissions()` have only the levels known so far, and the
  daily reset time is not stored. See [Daily Missions](src/modules/daily-missions/README.md) and
  [Dailies](src/modules/dailies/README.md).
- **Pets.** Only the maximum refinement percent of each pet is stored. The steps and the quality
  ranges are not. See [Pets](src/modules/pets/README.md).

If you have any of this data, see [Contributing](#contributing).

---

## Contributing

Bug Reports, Feature Requests, and Pull Requests are welcome on GitHub at
[https://github.com/chiefpansancolt/whiteout-survival-data](https://github.com/chiefpansancolt/whiteout-survival-data).
This project is intended to be a safe, welcoming space for collaboration, and contributors are
expected to adhere to the [Contributor Covenant](https://www.contributor-covenant.org/) code of
conduct.

To see more about Contributing check out this [document](.github/CONTRIBUTING.md).

1. Fork Repo and create new branch
2. Once all is changed and committed create a pull request.
3. Ensure all merge conflicts are fixed and CI is passing.

---

## Development

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for setup instructions and
[DEVELOPMENT.md](.github/DEVELOPMENT.md) for the full guide on adding new modules.

```bash
pnpm install         # Install dependencies
pnpm build           # Build with tsup
pnpm test:coverage   # Run tests with the 100% coverage gate
pnpm lint            # Type-check + ESLint
pnpm format          # Format with Prettier
pnpm sample          # Exercise queries end to end
```

---

## Support the Project

If you find this project helpful, consider supporting its development:

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/GitHub-Sponsor-pink?style=for-the-badge&logo=github)](https://github.com/sponsors/chiefpansancolt)
[![Ko-fi](https://img.shields.io/badge/Ko--fi-F16061?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/chiefpansancolt)
[![Patreon](https://img.shields.io/badge/Patreon-F96854?style=for-the-badge&logo=patreon&logoColor=white)](https://patreon.com/chiefpansancolt)

</div>

---

## License

whiteout-survival-data is available as open source under the terms of the [MIT License](LICENSE).

---

## Disclaimer

This project is not affiliated with, endorsed by, or connected to Whiteout Survival or Century
Games. Game images and names are used for reference purposes only.

---

<div align="center">
  <p>Built with ❤️ by <a href="https://github.com/chiefpansancolt">chiefpansancolt</a></p>
</div>

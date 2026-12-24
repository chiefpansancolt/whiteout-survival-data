# Daybreak Island

The Daybreak Island upgrade tables and decorations. Use it to look up the Lumber Camp and Tree of
Life levels, and the cost, Prosperity, and buff of each decoration.

## Usage

```ts
import {
  DAYBREAK_ISLAND_TIMBERMILL,
  DAYBREAK_ISLAND_UNLOCK_FURNACE_LEVEL,
  decoration,
  lumberCamp,
  treeOfLife,
} from "whiteout-survival-data";

// Tree of Life level 8 and its buff
const level8 = treeOfLife().find("tree-of-life-level-8");
console.log(level8?.buff.stat, level8?.buff.value); // 'Troops Deployment Capacity' '+3K'

// Lumber Camp levels that need Tree of Life level 5 or higher
const camp = lumberCamp()
  .get()
  .filter((l) => l.treeOfLifeLevelRequired >= 5);

// Mythic decorations that are not limited, and one decoration with its levels
const mythic = decoration()
  .byCategory("Mythic")
  .get()
  .filter((d) => !d.limited);
const lighthouse = decoration().find("starry-lighthouse");
console.log(mythic.length, lighthouse?.levels?.length);

// The Furnace level at which Daybreak Island unlocks
console.log(DAYBREAK_ISLAND_UNLOCK_FURNACE_LEVEL); // 19

// The Timbermill that replaces the Lumber Camps after the last tree
console.log(DAYBREAK_ISLAND_TIMBERMILL); // { lifeEssencePerHourPerWorker: 40, capacity: 2000 }
```

## Query methods

| Method                 | Returns          | Description                             |
| ---------------------- | ---------------- | --------------------------------------- |
| `byCategory(category)` | decoration query | Decorations of one `DecorationCategory` |

Only `decoration()` has a filter. `lumberCamp()` and `treeOfLife()` have the terminal methods only.
The categories are `Basic`, `Vegetation`, `Common`, `Uncommon`, `Rare`, `Epic`, `Mythic`, `Unique`,
and `Other`. The terminal methods `get`, `first`, `find`, `findByName`, `search`, and `count` are
described in [How It Works](../../../README.md#how-it-works).

## Data

The data is in `data/daybreak-island/`. The three factories are exported from this one module.

| Factory        | Entries | File                | Description                                               |
| -------------- | ------- | ------------------- | --------------------------------------------------------- |
| `lumberCamp()` | 10      | `lumber-camp.json`  | Lumber Camp levels: workers, rate, and requirements       |
| `treeOfLife()` | 10      | `tree-of-life.json` | Tree of Life levels: requirements, essence rate, and buff |
| `decoration()` | 126     | `decoration.json`   | Every decoration, in 9 categories                         |

A Tree of Life `buff` has `stat` and `value` for display, for example `"Troops Deployment Capacity"`
and `"+1K"`. It also has a parsed `amount` and `unit`, for example `1000` and `'flat'`, so that a
caller can add up buffs. The buff of a decoration level has the same shape.

A `Decoration` has `category`, and then only the fields that fit its category.

| Category   | Count | Fields                                                          |
| ---------- | ----- | --------------------------------------------------------------- |
| Basic      | 20    | `cost` (Gems, Wood, or Meat as an `items()` id) and `limit`     |
| Vegetation | 7     | Same as Basic                                                   |
| Common     | 12    | `prosperityAtMaxLevel`, `limit`, `lifeEssenceCost` (1,000)      |
| Uncommon   | 6     | `prosperityAtMaxLevel`, `limit`, `lifeEssenceCost` (2,000)      |
| Rare       | 12    | `levels`, `limit`, `lifeEssenceCost` (3,000)                    |
| Epic       | 11    | `levels`, `limit`, `lifeEssenceCost` (5,000), 4 are `limited`   |
| Mythic     | 53    | `levels`, `limit`, `lifeEssenceCost` (10,000), 47 are `limited` |
| Unique     | 3     | `levels` and `limit`. No standard rarity progression            |
| Other      | 2     | `limit` and `maxLevel`. No cost, buff or prosperity             |

`levels` is a list of `{ level, cost, prosperity, buff }`. `cost` is the number needed to reach that
level. For Starry Lighthouse it counts contracts, as the Notes explain.

## Notes

Daybreak Island unlocks at Furnace Level 19, the value of `DAYBREAK_ISLAND_UNLOCK_FURNACE_LEVEL`.
The player builds the Dock, and the island is discovered after about 3 days in real time.

Two identical Lumber Camps clear the starting forest of the island. Each cleared tree can drop Life
Essence, Hero Shards, or gear. After the forest is clear, a Timbermill takes over Life Essence
production. It has no levels and no table, so its two flat facts are in the constant
`DAYBREAK_ISLAND_TIMBERMILL`: `lifeEssencePerHourPerWorker` is 40 and `capacity` is 2,000.

The Lumber Camps then become normal decorations. All workers of the Lumber Camps go to work in the
Timbermill, so the two camps at level 4 or higher, with 2 workers each, give 4 workers: 160 Life
Essence an hour, and 12.5 hours to fill the 2,000. The number of workers is derived from the Lumber
Camp data. The Timbermill has no levels or upgrades.

The Tree of Life `buff` alternates between "Healing Speed +30%" on odd levels and a growing combat
or capacity stat on even levels. The pattern breaks at levels 9 and 10, so each `buff` is stored per
level and is not computed.

The `lifeEssenceCost` of a Common or Uncommon decoration is stated once for the whole rarity in the
prose of the game. It is not a table column. The same is true for Rare, Epic, and Mythic, at 3,000,
5,000, and 10,000. Snow Castle (Mythic) is a confirmed exception at 12,000.

The user collected the full per-level data for Rare, Epic, and Mythic and imported it. The `limit`
came from the same pass and is 1 for every item checked so far.

Limited is not a rarity. It is the `limited` flag on a decoration that is otherwise a normal Epic
(maximum level 5) or Mythic (maximum level 10). It marks decorations that come from a shop rotation,
an event pack, or a ranking reward and not from the Life Essence upgrade path. The flag is omitted,
not `false`, on all other decorations. Limited decorations have no `lifeEssenceCost`. Some of them
have confirmed `cost` and `prosperity` for each level but no buff data yet. Those levels carry a
blank buff (`stat: ''`, `value: '+0'`, `amount: 0`, `unit: 'flat'`) and are not left out.

Other holds the Lumber Camp and the Timbermill. Neither gives a buff, costs anything, or counts
toward prosperity, so they have no `levels`. The `maxLevel` field gives their top level: 10 for the
Lumber Camp (the same as `lumberCamp().count()`) and 1 for the Timbermill. The `limit` is 2 for the
Lumber Camp and 1 for the Timbermill. The Lumber Camp level data, and the Life Essence the
Timbermill gives, stay in `lumberCamp()` and `DAYBREAK_ISLAND_TIMBERMILL`.

The three Unique decorations do not follow a standard rarity progression, so `limited` does not
apply to them. Starry Lighthouse is a single decoration that unlocks at Tree of Life level 10 with a
50,000 Life Essence blueprint, and it upgrades to level 10. Its `cost` is General Accessory
Construction Contracts (0 to 180) and not Life Essence. Its `buff` combines two stats,
`"Troops' Lethality, Troops' Health"`, at +1% per level, like the four-stat buff of Serpent
Sanctuary. Its `prosperity` rises 2,000 per level to 20,000 at level 10. Harbor of Hope comes from
the Silverfrost Shop on a recurring but irregular basis. This is closer to the standing availability
of Starry Lighthouse than to a limited-time Epic or Mythic, so it is `Unique` and not
`limited: true`.

Names and buff text are copied as the game shows them. Two misspelled decoration names are
corrected: `hero-s-sanctun` is named "Hero’s Sanctum" and `floating-markert` is named "Floating
Market". Their ids keep the old spelling so that no reference breaks. As a result
`decoration().find('heros-sanctum')` returns nothing, and `decoration().find('hero-s-sanctun')` has
the full level data.

`img` is set on every decoration except Harbor of Hope, Starry Lighthouse and Celestial Journey. It
is stored under `images/daybreak-island/`. The images come from the island planner at wostools.net
and keep the size the site serves, so they are not all the same size. The site does not name the
five Pine Trees by numeral. Pine Tree I to V use its five Pine Tree images in the order of their
site ids. Cannon is the one exception to the planner source. Its image is a crop from the Tundra
Arms League legion rewards screenshot.

The per-level buffs of Cannon and Polar Hothouse are not documented, so their levels carry blank
buffs. Winter’s Marvel is known to raise Troops’ Defense, but its per-level values are not
confirmed. They copy the +1% to +10% steps that every other Troops’ Defense limited Mythic uses.

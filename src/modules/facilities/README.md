# Facilities

Ten functional buildings that have no levels or build cost. Use it to look up what each hub does in
the game and how much power it adds.

## Usage

```ts
import { facilities, STARTING_BUILDING_POWER } from "whiteout-survival-data";

const heroHall = facilities().findByName("Hero Hall");
console.log(heroHall?.description);

const matches = facilities().search("office");
console.log(matches.map((facility) => facility.name)); // [ 'Enlistment Office' ]

console.log(facilities().count()); // 10

console.log(heroHall?.power); // 50
console.log(STARTING_BUILDING_POWER); // 400
```

## Query methods

`facilities()` has no filters of its own. The shared terminal methods (`get`, `first`, `find`,
`findByName`, `search`, `count`) are described in [How It Works](../../../README.md#how-it-works).

## Data

The data is in `data/chief/facilities.json`. Each of the 10 entries has `id`, `name`, and
`description` (what the facility does in the game). An entry can also have `img` (icon path),
`unlockFurnaceLevel`, the Furnace level at which the facility unlocks, and `power`. The entries are
Hero Hall, Dawn Academy, Beast Cage, Lighthouse, Arena, Chief's House, Explorer's Cabin, Suggestion
Box, Enlistment Office, and Monument.

## Notes

These buildings have no upgrade levels and no build cost. A `Building` entry would leave `levels`
and `maxLevelLabel` empty, so facilities use their own minimal shape.

Each chief starts with `STARTING_BUILDING_POWER` (400) of building power. A facility adds its
`power` on top of that:

| Facility         | Power |
| ---------------- | ----- |
| Hero Hall        | 50    |
| Explorer's Cabin | 50    |
| Lighthouse       | 100   |
| Arena            | 100   |
| Chief's House    | 100   |
| Monument         | 100   |

The package owner gave these values. Dawn Academy, Beast Cage, Suggestion Box, and Enlistment Office
have no `power` yet, because no value is known for them.

Enlistment Office replaces troops lost in battle from a reserve pool once the Infirmary's injured
troops capacity is exceeded. Accumulated Loyalty gates it, and its capacity is four times the
Infirmary's own.

Every facility except the Monument has an `unlockFurnaceLevel`:

| Facility          | Furnace level |
| ----------------- | ------------- |
| Suggestion Box    | 2             |
| Hero Hall         | 4             |
| Explorer's Cabin  | 4             |
| Chief's House     | 6             |
| Lighthouse        | 7             |
| Arena             | 8             |
| Enlistment Office | 11            |
| Beast Cage        | 18            |
| Dawn Academy      | 25            |

The package owner gave the Furnace level 2 of the Suggestion Box from the game. The description of
Dawn Academy states its level. The pets module also lists Furnace level 18 for the Beast Cage.

The Monument tracks Milestones and the puzzle pieces of the Tundra Album. It has no `img` and no
`unlockFurnaceLevel` yet, because neither is known.

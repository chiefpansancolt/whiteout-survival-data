# calculateChiefGear

Calculates the materials, gear score, power, and event points for upgrading Chief Gear pieces from a
start level to an end level.

## Usage

```ts
import { calculateChiefGear } from "whiteout-survival-data";

const result = calculateChiefGear([
  { from: null, to: "common-star-1" },
  { from: "common-star-1", to: "rare-star-1" },
]);
result.steps; // 4
result.materials; // [{ itemId: 'hardened-alloy', amount: 22000 }, { itemId: 'polishing-solution', amount: 220 }]
result.score; // 10500
result.power; // 510000
result.eventPoints.svs; // 126720
```

## Input

| Field    | Type             | Meaning                                                                          |
| -------- | ---------------- | -------------------------------------------------------------------------------- |
| `ranges` | `UpgradeRange[]` | One range for each gear piece to upgrade. Defaults to `[]`, which costs nothing. |

Each range is `{ from, to }`. Both are level `id` values from `chiefGear()`, such as `common-star-0`
or `rare-star-3`. Use `from: null` for a piece that has no level yet, so the first level counts as a
step. A range with the same `from` and `to` costs nothing.

## Result

| Field         | Meaning                                                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `steps`       | Number of levels bought, counting every stage inside a star.                                                                     |
| `materials`   | Total amount of each item, as `{ itemId, amount }`, added over all ranges.                                                       |
| `score`       | Gear score gained.                                                                                                               |
| `power`       | Power gained. For each range, the `powerTotal` of the last level minus the `powerTotal` of the first level (0 for `from: null`). |
| `eventPoints` | Points in `svs`, `allianceShowdown`, `kingOfIcefield`, and `hallOfChief`.                                                        |

## How it works

The levels of `chiefGear()` form one ordered list. For a range, the calculator buys every level
after `from` up to and including `to`. It adds the materials and the score of those levels, and the
power gain is the difference of the cumulative `powerTotal` values. Ranges are added together, so
two pieces cost the sum of their ranges.

SvS points are the sum of the materials used times the points that each material pays. The
calculator reads the rows of Lunar Amber, Design Plans, Polishing Solution, and Hardened Alloy from
the `scoring` lists of `svs-state-of-power` in `events()`, so no point value is copied into code.
Hardened Alloy pays 144 points for each 50, so each one is worth 2.88. In the example, 22,000
Hardened Alloy and 220 Polishing Solution give 63,360 and 63,360, which is 126,720.

The other events pay points for the score. The calculator multiplies the score by the points that
the "Raise Chief Gear max score" row pays in `alliance-showdown`, `king-of-icefield`, and
`hall-of-chief`.

## Errors

An `Error` is thrown when a range names a level that does not exist. A `RangeError` is thrown when a
range goes down, with `to` before `from`.

## Data and assumptions

The levels come from `chiefGear()`, which has 150 levels from `common-star-0` to
`legendary-t6-star-3-stage-0`. The score and power are the stored values of the data. Only the
pieces and levels in `chiefGear()` can be calculated. The calculator does not know which piece a
range belongs to, so a caller keeps track of that.

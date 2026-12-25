# calculateWishSigils

Calculates the Wish Sigils that you earn each day and each week, as a minimum and a maximum. Wish
Sigils buy the furniture and the general goods of the [Wish Shop](../../wish-shop/README.md).

## Usage

```ts
import { calculateWishSigils } from "whiteout-survival-data";

const result = calculateWishSigils({ developmentIndex: 2_750_000, farmUnlocked: true });
result.perDay; // { min: 2800, max: 3600 }
result.perWeek; // { min: 19600, max: 25200 }
result.developmentIndexPerDay; // 2000
result.farmPerDay; // { min: 800, max: 1600 }
```

## Input

| Field              | Type      | Meaning                                                                 |
| ------------------ | --------- | ----------------------------------------------------------------------- |
| `developmentIndex` | `number`  | The Development Index of the chief. A whole number from 1 to 9,999,999. |
| `farmUnlocked`     | `boolean` | Whether the Farm is unlocked. Defaults to `false`.                      |

## Result

| Field                    | Meaning                                                                         |
| ------------------------ | ------------------------------------------------------------------------------- |
| `tierId`                 | The id of the tier of `developmentIndexRewards()` that holds the index.         |
| `developmentIndexPerDay` | The Wish Sigils of the Development Index Daily Reward for that tier.            |
| `farmPerDay`             | The `min` and `max` Wish Sigils of the Farm each day. Both are 0 without Farm.  |
| `perDay`                 | The `min` and `max` Wish Sigils each day, from the index and the Farm together. |
| `perWeek`                | The `min` and `max` Wish Sigils each week, which is seven days of `perDay`.     |

The Development Index reward is a fixed amount for each tier, so it adds the same to the minimum and
the maximum. The Farm is the only part that varies. It gives 4 collections each day, and each
collection is 200 to 400 Wish Sigils, so the Farm adds 800 to 1,600 each day.

## Constants

`WISH_SIGIL_CALCULATOR` holds `farmCollectionsPerDay` (4), `farmSigilsPerCollection` (`min` 200 and
`max` 400), and `daysPerWeek` (7).

## Errors

It throws `RangeError` when `developmentIndex` is not a whole number or is outside the ranges of
`developmentIndexRewards()`.

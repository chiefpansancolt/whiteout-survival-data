# Wish Shop

The Wish Shop sells goods for Wish Sigils. It has one section for each of the fourteen entertainment
buildings and one General Shop. Use it to look up what a piece costs, how many you can buy, and
whether the stock refreshes.

## Usage

```ts
import { developmentIndexRewards, items, wishes, wishShop } from "whiteout-survival-data";

const bakery = wishShop().find("the-bakery");
for (const entry of bakery?.entries ?? []) {
  console.log(items().find(entry.itemId)?.name, entry.sigilCost, entry.limit);
}
// Blueprint 3000 1
// Counter 2500 1
// ...

const general = wishShop().general().first();
console.log(general?.refresh); // 'weekly'
console.log(general?.entries.length); // 6

console.log(wishShop().buildings().count()); // 9

const cafeWish = wishes().byBuilding("cafe").first();
console.log(cafeWish?.name); // "Let Coffee's Rich Aroma Inspire You"
console.log(cafeWish?.unlocks.fireCrystalLevel); // 4

const tier = developmentIndexRewards().atIndex(2_750_000).first();
console.log(tier?.name); // '2,500,001 to 3,000,000'
console.log(tier?.rewards.map((r) => `${r.amount} ${items().find(r.itemId)?.name}`));
```

## Query methods

| Method         | Returns         | Description                                                |
| -------------- | --------------- | ---------------------------------------------------------- |
| `.buildings()` | `WishShopQuery` | Keeps the fourteen sections of the entertainment buildings |
| `.general()`   | `WishShopQuery` | Keeps the General Shop                                     |

The shared terminal methods (`get`, `first`, `find`, `findByName`, `search`, `count`) are described
in [How It Works](../../../README.md#how-it-works).

## Data

The data is in `data/chief/wish-shop.json`. Each of the 15 sections has:

| Field        | Description                                                            |
| ------------ | ---------------------------------------------------------------------- |
| `id`         | The id of the building, or `general`                                   |
| `name`       | The name of the building, or `General Shop`                            |
| `buildingId` | The id in `buildings()`. The General Shop has none                     |
| `refresh`    | `never` for a building section, `weekly` for the General Shop          |
| `entries`    | The goods of the section, each with `itemId`, `sigilCost`, and `limit` |

`itemId` resolves in `items()`. `sigilCost` is the price of one piece in Wish Sigils. `limit` is how
many pieces you can buy. A building section has the furniture of the first level of the building,
with the same item ids, prices, and quantities as its `cost` in `buildings()`. You buy these once,
up to the limit. A shared piece has an entry in each building that uses it, because its price can
differ by building: the Counter costs 2500 for The Bakery and the Tea Milk Shop and 1800 for the
Cafe.

The General Shop sells Fire Crystal, 100 Enhancement XP Component, Design Plans, Polishing Solution,
1h General Speedup, and the Lv.3 Custom Secured Resource Chest. Its limits come back every week.

## Development Index rewards

The Wish Sigils come from the Development Index Daily Reward, which is why the shop and the index
belong together. `developmentIndexRewards()` returns the six tiers of the reward table. Each tier is
a range of Development Index, with five rewards: Wish Sigils, a Gold Key, 100 Enhancement XP
Component, Treasure Boxes, and Lv.2 Custom Secured Resource Chests.

| Method        | Returns                       | Description                                       |
| ------------- | ----------------------------- | ------------------------------------------------- |
| `.atIndex(n)` | `DevelopmentIndexRewardQuery` | Keeps the tier whose range contains the index `n` |

`atIndex` returns an empty query when `n` is below 1 or above 9,999,999. The shared terminal methods
apply as above.

The data is in `data/chief/development-index-rewards.json`. Each tier has `id` (`tier-1` to
`tier-6`), `name` (the range as text), `from`, `to`, and `rewards`, a list of `{ itemId, amount }`
that resolves in `items()`. The ranges follow each other without a gap, from 1 to 9,999,999.

The Development Index of a chief is the sum of the `developmentIndex` of the buildings, which each
level of `buildings()` has.

## Wishes

`wishes()` returns the 16 Wishes. A Wish asks for a building task and pays out Gems, one special
item, Wish Sigils, Treasure Boxes, and Lv.2 Custom Secured Resource Chests.

| Method            | Returns     | Description                                       |
| ----------------- | ----------- | ------------------------------------------------- |
| `.byBuilding(id)` | `WishQuery` | Keeps the wishes whose goal is the given building |

The data is in `data/chief/wishes.json`. Each wish has:

| Field         | Description                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------- |
| `id`          | `wish-1` to `wish-16`                                                                          |
| `name`        | The name of the wish, such as `Sweet Home`                                                     |
| `number`      | 1 to 16                                                                                        |
| `wish`        | The task as the game words it, such as `Build a Bakery`                                        |
| `description` | The request of the citizen                                                                     |
| `goal`        | `type` (`upgrade` or `build`), `buildingId`, and for an upgrade `count` and `fireCrystalLevel` |
| `unlocks`     | `fireCrystalLevel`, the Fire Crystal level that opens the wish, and `afterWishes`              |
| `rewards`     | A list of `{ itemId, amount }` that resolves in `items()`                                      |

`afterWishes` is `{ from, to, delayDays }`. The wish opens `delayDays` days after the last wish of
the range `from` to `to` is complete. Wishes 1 to 3 have none.

| Wishes   | Task                                                                | Fire Crystal level | Opens after             |
| -------- | ------------------------------------------------------------------- | ------------------ | ----------------------- |
| 1 to 3   | Upgrade the Shelters, Cookhouse, and Clinic to FC 1                 | 1                  |                         |
| 4 to 7   | Upgrade the Hunter's Hut, Sawmill, Coal Mine, and Iron Mine to FC 1 | 2                  | Wishes 1 to 3, 1 day    |
| 8 to 10  | Build The Bakery, Tea Milk Shop, and Vinyl Shop                     | 3                  | Wishes 4 to 7, 3 days   |
| 11 to 13 | Build the Gym, Cafe, and Cinema                                     | 4                  | Wishes 8 to 10, 3 days  |
| 14 to 16 | Build the Yoga Studio, Climbing Gym, and Farm                       | 5                  | Wishes 11 to 13, 3 days |

Every wish pays 1,000 Gems, 10 Treasure Boxes, and 20 Lv.2 Custom Secured Resource Chests. The Wish
Sigils are 500 for wishes 1 to 3, 1,000 for wishes 4 to 7, and 1,500 for wishes 8 to 16, 19,000 in
all. The special item is different in each wish.

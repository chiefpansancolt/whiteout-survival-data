# Items

The 580 functional items of the game: resources, currencies, chests, buffs, speedups, and more. Use
it to look up an item by id, to resolve the item ids that other modules use for rewards and costs,
or to read the loot table of a chest.

## Usage

```ts
import { items } from "whiteout-survival-data";

// All chests
const chests = items().byCategory("Chest").get();

// Look up an item by id
const chest = items().find("arena-star-chest");
console.log(chest?.name, chest?.category); // "Arena Star Chest" "Chest"

// The first rows of a chest loot table
console.log(chest?.rewardRates?.slice(0, 2));

// Search by name
const arena = items().search("arena");
```

## Query methods

| Method          | Returns     | Description                                              |
| --------------- | ----------- | -------------------------------------------------------- |
| `byCategory(c)` | `ItemQuery` | Items in category `c`. See the category list under Data. |

The shared terminal methods `get`, `first`, `find`, `findByName`, `search`, and `count` are
described in [How It Works](../../../README.md#how-it-works).

## Data

Items are in `data/chief/items.json`. Each entry has `id`, `name`, `img`, `category`, an optional
`description`, a list of `sources`, and an optional `rewardRates`. The 30 speedup items also have a
`speedup` with its `type` (`general`, `construction`, `troop`, `research`, `learning`, or `healing`)
and its length in `minutes`, read from the id (`speedup-general-1h` is 60 minutes).

`category` is one of 15 values.

| Category           | Items |
| ------------------ | ----- |
| Chest              | 100   |
| Resources          | 51    |
| Event              | 58    |
| Others             | 38    |
| Buff               | 31    |
| Hero Items         | 137   |
| Speedups           | 30    |
| Experts            | 18    |
| Chief Material     | 7     |
| Hero Gear Material | 11    |
| Pet                | 7     |
| Fire Crystal       | 4     |
| Teleporter         | 4     |
| Furniture          | 72    |
| Gift               | 12    |

`id` is a unique slug, not a slug made from the name alone. Several names repeat across categories.
The Skins module has the same rule.

`sources` is a plain list of where an item drops from, such as shops, events, and activities. It is
empty for 270 items.

`rewardRates` is a loot table, a list of `{ reward, amount, probabilityPercent }`. Only chests carry
it, and only 12 of the 100 chests do.

## Notes

Birthday Card entries are skipped, because they are a yearly login gift with no gameplay data.
Functional items are in this module, and cosmetic skins are in `skins()`.

`Speedups` holds the 30 general and type-specific speedup items. There are six types: general, troop
training, construction, research, learning, and troop healing. Each type has 1m, 5m, 1h, 3h, and 8h
items. The icons are built from the item image of the game, with a tile color and a time label for
each length.

The icons of Alliance XP and Activity Triumph Points, two items of the activity bar of the Daily
Missions, are cropped from the tooltip of a reward level of the bar, and the frame is removed. The
four resource packs of the bar, 10k Meat, 10k Wood, 1k Coal, and 1k Iron, are in `Resources`. The
names are as the game words them.

Five items fit more than one category, all of them involving Chest. Seeker's Chest fits both `Chest`
and `Experts`. `Chest` wins in every case because it is the more specific category.

Chest rewards come in two structured shapes: a "Reward Rates" bullet list, and an `Item`,
`Quantity`, `Chance` table in which the item name cell spans several tiers. The parser reads both.
The other chests describe rewards in prose only and get no `rewardRates`.

### Enhancement XP Component

Hero gear upgrades use the Enhancement XP Component in two sizes, so `Hero Gear Material` has
`enhancement-xp-component-10` and `enhancement-xp-component-100`, named
`10 Enhancement XP Component` and `100 Enhancement XP Component`. They share one icon. A reward with
no size in its source links to the 100 item. The upgrade costs of hero gear are plain XP and do not
link to an item. Their id is `enhancement-xp`, which is not in `items()`.

### Custom Epic and Mythic Hero Gear Chests

The Custom Epic Hero Gear Chest and the Custom Mythic Hero Gear Chest are in `Hero Gear Material`
and not in `Chest`. Hero gear empowerment spends the Mythic chest as a material, with Mithril. The
Lucky Hero Gear Chest stays in `Chest`.

### Hero XP

`hero-xp` is the general Hero XP item. It has four pack items, `hero-xp-1k`, `hero-xp-5k`,
`hero-xp-10k`, and `hero-xp-50k`, with the same icon on a tile and the amount on top. The tile is
green for 1k, blue for 5k, purple for 10k, and orange for 50k.

### Hero Shards

Every hero has a Shard item in `Hero Items`, named `<Hero> Shard`. Its icon is also the `shardImg`
of the hero. The id of the 38 shards from Jeronimo to Aisha is the id of the hero plus `-shard`,
such as `jeronimo-shard`. The shards of the first 30 heroes keep their older ids, such as
`hero-shard-gen-1a`. The package has no sources for the 38 newer shards.

Each of the 55 heroes with an exclusive weapon also has a `<Hero> Widget Puzzle Piece` item in
`Hero Items`, with the id `<hero-id>-widget-puzzle-piece`. The icon is `<Name>-WidgetPuzzle.png` in
the image folder of the hero.

### Hero Shard Chests and Hero Widget Chests

There is a `Hero Shard Chest S1` to `Hero Shard Chest S19` and a `Hero Widget Chest S1` to
`Hero Widget Chest S19` in `Chest`, one of each for the heroes of every season.

### Battle Commendation Custom Chests

The Battle Commendation Custom Chest has one item for each generation from 2 to 19, with the ids
`battle-commendation-custom-chest-gen-2` to `battle-commendation-custom-chest-gen-19`. Each has its
own icon, which shows the portrait of one hero of that generation. The name keeps the wording of the
game, with the generation in it: `Battle Commendation Custom Chest - Gen 2 Hero`. The chest is a
reward of the Battle personal ranking of State of Power. The package does not say which generation a
ranking row pays, so the reward lists all 18 chests in `itemIds`.

### Gifts

`Gift` holds the 12 gifts. Each has an icon in `images/items/gifts/`, named `<id>.png`, and a
description that says where it comes from. `sources` lists the places:

| Gift                   | Sources                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------ |
| Epic Showdown          | Arena                                                                                      |
| Gift Strength in Unity | Special Events, King of Icefield, Alliance Showdown, Alliance Mobilization, State of Power |
| Flowers                | Daily Missions                                                                             |
| Cake                   | Special Events                                                                             |
| Luxury Coupe, Rocket   | VIP, unlocks at VIP level 9, requires purchase                                             |
| Fantasy Wheel          | Gift Level Perks, unlocks at Gift Lv. 15, requires purchase                                |
| Sunken Palace          | Gift Level Perks, unlocks at Gift Lv. 20, requires purchase                                |
| Cloud Voyager          | Gift Level Perks, unlocks at Gift Lv. 25, requires purchase                                |
| Polar Express          | Prestige Merit, unlocks at Frost Sphere Tier 1, requires purchase                          |
| Starlight Castle       | Prestige Merit, unlocks at Frost Sphere Tier 6, requires purchase                          |
| Arena of Stars         | Arena of Glory, season reward for 1st to 3rd place                                         |

The Gift Strength in Unity is also a reward of Alliance Mobilization. Its name is the one that the
event uses. The ids are `gift-` and the name, such as `gift-flowers`.

### Hero Gear

Common, Uncommon, Rare, Epic, and Mythic Hero Gear are in `Hero Gear Material`, with the ids
`common-hero-gear` to `mythic-hero-gear`. Each has one icon, the goggles of its rarity on a tile in
the rarity colour: grey, green, blue, purple, and orange. The icon stands for the whole rarity. The
package has no sources for them.

### Resources

The 51 items of `Resources` are the three Custom Resource Chests, the three Custom Secured Resource
Chests, the plain `meat`, `wood`, `coal`, `iron`, and `steel` items, and the resource packs of Meat,
Wood, Coal, and Iron. They match the Resources tab of the in-game Backpack. Meat, Wood, Coal, and
Iron each have packs of 100, 1k, 10k, 100k, and 1M. Every pack also has a Secured version, which the
game marks with a shield.

An id is the resource and the size, such as `meat-10k`, with `-secured` added for the Secured
version, such as `meat-10k-secured`.

The pack icons are in `images/items/resources/`. Each is the item image of the game on a tile with
the count on top. The tile is grey for 100, green for 1k, blue for 10k and 100k, and purple for 1M.
The package has no loot, source, or content data for the Secured chests and packs, so they only have
a name, an icon, and for the packs a description.

### Furniture

The 72 furniture items are the pieces that the fourteen entertainment buildings need, plus a
Blueprint for each building. They come from the in-game data of the package owner. The owner states
that furniture is bought with Wish Sigils in the Wish Shop, so `sources` is `Wish Shop` for all of
them. The Wish Sigil is its own item, `wish-sigil`. Each building has its own Blueprint item, with
the id `<building-id>-blueprint`, such as `the-bakery-blueprint`, because the game shows a different
picture for each building. A Blueprint is named `Blueprint`, as in the costs of the buildings.

Fifty furniture items have an icon in `images/items/furniture/`, named `<id>.png`. The 22 items of
the Ski Resort, the Parking Lot, the Gaming Parlor, the Bunjee Tower, and the Swimming Pool have no
icon yet, so their `img` is empty. A piece that several buildings use is one item: the Counter and
the Table & Chair Set. Its price can differ by building, so the `pricePerItem` stays on the cost of
the building and not on the item. The Wish Shop prices and limits are in
[`wishShop()`](../wish-shop/README.md), with the Development Index rewards that give the Wish
Sigils.

The Wish Sigil is the currency of the Wish Shop, which the package owner states for the furniture of
the entertainment buildings. It is in `Others`, with the other standing currencies, because the game
gives it as a daily reward and not as an event token. Its `sources` are the two that the game lists
on the Obtain more screen of the item: the Wish Station ("Obtained by completing Survivor Wishes")
and the Development Index Daily Reward. The `description` is written for the package. The Wish
Voucher is a different item, which unlocks random Kasia's Wish House rewards.

The icon is cropped from a screenshot of that screen that the package owner supplied. The coin is
cut from its orange tile on a transparent background.

### Gareth Sigil

Gareth has a named sigil, in the same group as the sigils of the other ten experts. Named sigils
come from Expert progression such as Tundra Trek and Frontier Trek, from packs, and from the
conversion of Common Expert Sigils. The `description` and the `sources` are the ones that all ten
other named sigils have, written for Gareth. The game wording of this item was not found.

The icon is cropped from a screenshot of a rewards screen that the package owner supplied. It shows
the sigil as a reward with a count of 200, on its orange tile. The crystal is lifted from the tile
to a transparent background, with the digits of the count rebuilt from the pixels around them, and
is fitted to the same 128 by 128 frame as the other sigils. The source was small, so the face is
softer than on the other icons.

### Justus Sigil

The Justus Sigil has the same description and sources as the other named sigils. Its icon is the
item image of the game, in the same 128 by 128 frame as the other sigils.

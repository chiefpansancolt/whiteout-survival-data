import { experts } from '@/modules/experts';
import { heroes } from '@/modules/heroes';
import { ItemQuery, items } from '@/modules/items';
import { existsSync } from 'fs';
import { join } from 'path';
import { testQueryBaseContract } from '../helpers';

testQueryBaseContract('items', () => items());

describe('ItemQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = items().get().slice(0, 1);
    expect(new ItemQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new ItemQuery().count()).toBeGreaterThan(0);
  });

  it('byCategory() filters to the given category', () => {
    const chests = items().byCategory('Chest');
    expect(chests.count()).toBe(100);
    expect(chests.get().every((i) => i.category === 'Chest')).toBe(true);
  });
});

describe('Item catalog', () => {
  it('tracks 580 items across 15 categories', () => {
    expect(items().count()).toBe(580);
    expect(items().byCategory('Hero Items').count()).toBe(137);
    expect(items().byCategory('Pet').count()).toBe(7);
    expect(items().byCategory('Chief Material').count()).toBe(7);
    expect(items().byCategory('Hero Gear Material').count()).toBe(11);
    expect(items().byCategory('Chest').count()).toBe(100);
    expect(items().byCategory('Resources').count()).toBe(51);
    expect(items().byCategory('Buff').count()).toBe(31);
    expect(items().byCategory('Fire Crystal').count()).toBe(4);
    expect(items().byCategory('Experts').count()).toBe(18);
    expect(items().byCategory('Teleporter').count()).toBe(4);
    expect(items().byCategory('Others').count()).toBe(38);
    expect(items().byCategory('Event').count()).toBe(58);
    expect(items().byCategory('Speedups').count()).toBe(30);
    expect(items().byCategory('Furniture').count()).toBe(72);
    expect(items().byCategory('Gift').count()).toBe(12);
  });

  it('has the Custom Resource Chests and their Secured versions in Resources', () => {
    for (const level of [1, 2, 3]) {
      const chest = items().find(`lv-${level}-custom-resource-chest`)!;
      const secured = items().find(`lv-${level}-custom-secured-resource-chest`)!;
      expect(chest.name).toBe(`Lv.${level} Custom Resource Chest`);
      expect(secured.name).toBe(`Lv.${level} Custom Secured Resource Chest`);
      expect(chest.category).toBe('Resources');
      expect(secured.category).toBe('Resources');
      expect(secured.img).not.toBe(chest.img);
    }
  });

  it('has a pack of each size and a Secured version for Meat, Wood, Coal, and Iron', () => {
    const sizes = {
      meat: ['100', '1k', '10k', '100k', '1m'],
      wood: ['100', '1k', '10k', '100k', '1m'],
      coal: ['100', '1k', '10k', '100k', '1m'],
      iron: ['100', '1k', '10k', '100k', '1m'],
    };
    for (const [resource, list] of Object.entries(sizes)) {
      for (const size of list) {
        const id = `${resource}-${size}`;
        const pack = items().find(id)!;
        expect(pack.category).toBe('Resources');
        expect(pack.img).toBe(`/images/items/resources/${id}.png`);
        expect(existsSync(join(__dirname, '../..', pack.img))).toBe(true);
        const secured = items().find(`${id}-secured`)!;
        expect(secured.name).toBe(`${pack.name} (Secured)`);
        expect(secured.category).toBe('Resources');
        expect(existsSync(join(__dirname, '../..', secured.img))).toBe(true);
      }
    }
    expect(items().find('1k-meat-secured')).toBeUndefined();
    expect(items().find('meat-1k-secured')!.name).toBe('1k Meat (Secured)');
    expect(items().find('meat-1m')!.name).toBe('1M Meat');
  });

  it('has the plain Meat, Wood, Coal, Iron, and Steel in Resources, with the icon of their resource', () => {
    for (const id of ['meat', 'wood', 'coal', 'iron', 'steel']) {
      const item = items().find(id)!;
      expect(item.category).toBe('Resources');
      expect(item.img).toBe(`/images/items/${id}.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
    }
  });

  it('has an Enhancement XP Component item for the 10 and one for the 100, with one icon', () => {
    for (const size of [10, 100]) {
      const item = items().find(`enhancement-xp-component-${size}`)!;
      expect(item.name).toBe(`${size} Enhancement XP Component`);
      expect(item.category).toBe('Hero Gear Material');
      expect(item.img).toBe('/images/items/enhancement-xp-component.png');
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
    }
  });

  it('has the Wish Sigil, the currency of the Wish Shop, with an icon file', () => {
    const sigil = items().find('wish-sigil')!;
    expect(sigil).toMatchObject({
      name: 'Wish Sigil',
      category: 'Others',
      img: '/images/items/wish-sigil.png',
      sources: ['Wish Station', 'Development Index Daily Reward'],
    });
    expect(existsSync(join(__dirname, '../..', sigil.img))).toBe(true);
  });

  it('buys every furniture item in the Wish Shop', () => {
    for (const item of items().byCategory('Furniture').get()) {
      expect(item.sources).toEqual(['Wish Shop']);
    }
  });

  it('has an icon file for every furniture item', () => {
    const furniture = items()
      .byCategory('Furniture')
      .get()
      .filter((i) => i.img !== '');
    expect(furniture).toHaveLength(50);
    for (const item of furniture) {
      expect(item.img).toBe(`/images/items/furniture/${item.id}.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
    }
  });

  it('resolves items tagged under both Chest and another tab to Chest', () => {
    const arenaStarChest = items().find('arena-star-chest')!;
    const seekersChest = items().find('seekers-chest')!;
    expect(arenaStarChest.category).toBe('Chest');
    expect(seekersChest.category).toBe('Chest');
  });

  it('has a parsed rewardRates loot table on some chests but not others', () => {
    const splendidLabyrinthTreasure = items().find('splendid-labyrinth-treasure')!;
    expect(splendidLabyrinthTreasure.rewardRates).toHaveLength(5);
    expect(
      splendidLabyrinthTreasure.rewardRates!.reduce((sum, r) => sum + r.probabilityPercent, 0),
    ).toBeCloseTo(100, 1);

    const frostseaHeroChest = items().find('frostsea-hero-chest')!;
    expect(frostseaHeroChest.rewardRates).toBeUndefined();
  });

  it('carries forward the rowspan-grouped item name for table-shaped reward rates', () => {
    const chefGearVarietyChest = items().find('chief-gear-variety-chest')!;
    expect(chefGearVarietyChest.rewardRates).toHaveLength(12);
    expect(new Set(chefGearVarietyChest.rewardRates!.map((r) => r.reward)).size).toBe(3);
  });

  it('has an empty sources array rather than a missing field when no sources are listed', () => {
    const wood = items().find('wood')!;
    expect(wood.sources).toEqual([]);
  });

  it('parses the French-spelled Resource Chest slug correctly', () => {
    const resourceChest = items().find('ressource-chest')!;
    expect(resourceChest.name).toBe('Resource Chest');
    expect(resourceChest.description).toBeDefined();
  });

  it('has an icon file for every Speedups item', () => {
    for (const item of items().byCategory('Speedups').get()) {
      expect(item.img).toBe(`/images/items/speedups/${item.id}.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
    }
  });

  it('has the 1m, 5m, 1h, 3h, and 8h speedup of every type', () => {
    const lengths = ['1m', '5m', '1h', '3h', '8h'];
    for (const type of ['general', 'troop', 'construction', 'research', 'learning', 'healing']) {
      const ids = items()
        .get()
        .filter((i) => i.speedup?.type === type)
        .map((i) => i.id);
      expect(ids).toEqual(lengths.map((length) => `speedup-${type}-${length}`));
    }
  });

  it('names speedups by duration and type', () => {
    const speedup = items().find('speedup-general-5m')!;
    expect(speedup.name).toBe('5m General Speedup');
    expect(items().find('speedup-healing-1h')!.name).toBe('1h Troop Healing Speedup');
  });

  it('has the three Frostdragon Tyrant trophies with icon files', () => {
    ['triumph-of-tyrant', 'glory-of-kings', 'trail-of-heroes'].forEach((id) => {
      const trophy = items().find(id)!;
      expect(trophy.category).toBe('Event');
      expect(existsSync(join(__dirname, '../..', trophy.img))).toBe(true);
    });
  });

  it('lists everything a Journey of Light Radiance Treasure holds as rewardRates of 100 percent', () => {
    const chests = ['common', 'premium', 'exquisite', 'dazzling'].map((n) =>
      items().find(`${n}-radiance-treasure`)!,
    );
    chests.forEach((c) => {
      expect(c.rewardRates).toHaveLength(3);
      c.rewardRates!.forEach((r) => expect(r.probabilityPercent).toBe(100));
    });
    expect(chests[3].rewardRates![0]).toEqual({
      reward: 'Mythic General Hero Shard',
      amount: 10,
      probabilityPercent: 100,
    });
  });
});

describe('speedup items', () => {
  const speedups = items()
    .get()
    .filter((i) => i.speedup !== undefined);

  it('has a speedup field on the 30 speedup items', () => {
    expect(speedups).toHaveLength(30);
  });

  it('reads the type and the minutes from the id', () => {
    for (const item of speedups) {
      const match = /^speedup-([a-z]+)-(\d+)(m|h)$/.exec(item.id)!;
      expect(item.speedup!.type).toBe(match[1]);
      expect(item.speedup!.minutes).toBe(Number(match[2]) * (match[3] === 'h' ? 60 : 1));
    }
  });

  it('keeps every speedup item in the Speedups category', () => {
    for (const item of speedups) expect(item.category).toBe('Speedups');
  });

  it('has a general 8 hour speedup of 480 minutes', () => {
    expect(items().find('speedup-general-8h')!.speedup).toEqual({ type: 'general', minutes: 480 });
  });
});

describe('expert sigils', () => {
  const sigilId = (expertId: string) =>
    expertId === 'baldur' ? 'baldurs-sigil' : `${expertId}-sigil`;

  it('has a sigil item with an icon file for every expert', () => {
    for (const expert of experts().get()) {
      const sigil = items().find(sigilId(expert.id));
      expect(sigil).toBeDefined();
      expect(sigil!.category).toBe('Experts');
      expect(existsSync(join(__dirname, '../..', sigil!.img))).toBe(true);
    }
  });

  it('gives the sigils of the experts one description pattern and the same sources', () => {
    for (const expert of experts().get()) {
      const sigil = items().find(sigilId(expert.id))!;
      expect(sigil.description).toBe(
        `Advances your relationship with Expert ${expert.name}. Once maxed, it can be used for Expert Research.`,
      );
      expect(sigil.sources).toEqual(['Tundra & Frontier Treks', 'Packs', 'Exchange Common Sigils']);
    }
  });

  it('names the Gareth Sigil like the other sigils', () => {
    expect(items().find('gareth-sigil')).toMatchObject({
      name: 'Gareth Sigil',
      img: '/images/items/gareth-sigil.png',
    });
  });
});

describe('items of the activity bar of the Daily Missions', () => {
  const packs = {
    'meat-10k': ['10k Meat', '/images/items/resources/meat-10k.png'],
    'wood-10k': ['10k Wood', '/images/items/resources/wood-10k.png'],
    'coal-1k': ['1k Coal', '/images/items/resources/coal-1k.png'],
    'iron-1k': ['1k Iron', '/images/items/resources/iron-1k.png'],
  };

  it('gives Alliance XP and Activity Triumph Points an icon file, and the Daily Missions as the source', () => {
    for (const id of ['alliance-xp', 'activity-triumph-points']) {
      const item = items().find(id)!;
      expect(item.category).toBe('Others');
      expect(item.img).toBe(`/images/items/${id}.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
      expect(item.sources).toEqual(['Daily Missions']);
    }
  });

  it('puts the 4 resource packs in Resources with an icon file, and the Daily Missions as the source', () => {
    for (const [id, [name, img]] of Object.entries(packs)) {
      const item = items().find(id)!;
      expect(item.name).toBe(name);
      expect(item.category).toBe('Resources');
      expect(item.img).toBe(img);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
      expect(item.sources).toEqual(['Daily Missions']);
    }
  });

  it('has no icon only for the furniture of the newest buildings', () => {
    expect(
      items()
        .get()
        .filter((i) => i.img === '')
        .map((i) => i.id),
    ).toEqual([
      'ski-resort-blueprint',
      'ski-suit',
      'skis',
      'repose-sofa',
      'parking-lot-master-blueprint',
      'parking-lot-annex-blueprint',
      'parking-lot-vehicle-blueprint',
      'gaming-parlor-blueprint',
      'curios-machine',
      'dart-pavilion',
      'glided-grabber',
      'parlor-lounges',
      'bunjee-tower-blueprint',
      'rebound-line',
      'safety-straps',
      'catching-berth',
      'pulley-block',
      'swimming-pool-blueprint',
      'boiler',
      'diving-platform',
      'lounge-chair',
      'lifeboy',
    ]);
  });

  it('has a Shard item for every hero, named after the hero, with the icon of the hero', () => {
    for (const hero of heroes().get()) {
      const shard = items().findByName(`${hero.name} Shard`);
      expect(shard).toBeDefined();
      expect(shard!.category).toBe('Hero Items');
      expect(shard!.img).toBe(hero.shardImg);
    }
  });

  it('has a Widget Puzzle Piece item for every exclusive weapon, with an icon', () => {
    const withWeapon = heroes()
      .get()
      .filter((h) => h.exclusiveWeapon !== undefined);
    expect(withWeapon).toHaveLength(55);
    for (const hero of withWeapon) {
      const piece = items().findByName(`${hero.name} Widget Puzzle Piece`);
      expect(piece).toBeDefined();
      expect(piece!.category).toBe('Hero Items');
      expect(existsSync(join(__dirname, '../..', piece!.img))).toBe(true);
    }
  });

  it('has a Hero Shard Chest and a Hero Widget Chest for each of the 19 seasons, with an icon', () => {
    for (let season = 1; season <= 19; season++) {
      for (const kind of ['Shard', 'Widget']) {
        const chest = items().find(`hero-${kind.toLowerCase()}-chest-s${season}`);
        expect(chest!.name).toBe(`Hero ${kind} Chest S${season}`);
        expect(chest!.category).toBe('Chest');
        expect(existsSync(join(__dirname, '../..', chest!.img))).toBe(true);
      }
    }
  });

  it('has one Shot Token item, with the sources of both former entries', () => {
    expect(items().find('short-token')).toBeUndefined();
    expect(items().findByName('Shot Token')!.id).toBe('shot-token');
    expect(items().find('shot-token')!.sources).toEqual([
      'State of Power',
      'King of Icefield',
      'Armament Competition',
      'Officer Project',
      'Defeat nearby Beasts',
      'Frostfire Mine',
      'Foundry Battle',
      'Dead Shot (Sign-in Rewards)',
      'Castle Battle',
    ]);
  });

  it('has the 12 gifts in the Gift category, each with an icon file', () => {
    const gifts = items().byCategory('Gift').get();
    expect(gifts.map((g) => g.name)).toEqual([
      'Epic Showdown',
      'Gift Strength in Unity',
      'Flowers',
      'Cake',
      'Luxury Coupe',
      'Rocket',
      'Fantasy Wheel',
      'Polar Express',
      'Sunken Palace',
      'Cloud Voyager',
      'Starlight Castle',
      'Arena of Stars',
    ]);
    for (const gift of gifts) {
      expect(gift.img).toBe(`/images/items/gifts/${gift.id}.png`);
      expect(existsSync(join(__dirname, '../..', gift.img))).toBe(true);
      expect(gift.sources!.length).toBeGreaterThan(0);
    }
  });

  it('gives the gifts that need a purchase the place and the level that unlock them', () => {
    const purchase = items()
      .byCategory('Gift')
      .get()
      .filter((g) => g.description!.includes('Requires purchase'));
    expect(purchase.map((g) => g.id)).toEqual([
      'gift-luxury-coupe',
      'gift-rocket',
      'gift-fantasy-wheel',
      'gift-polar-express',
      'gift-sunken-palace',
      'gift-cloud-voyager',
      'gift-starlight-castle',
    ]);
    expect(items().find('gift-starlight-castle')!.description).toContain('Frost Sphere Tier 6');
    expect(items().find('gift-cloud-voyager')!.description).toContain('Gift Lv. 25');
    expect(items().find('gift-rocket')!.sources).toEqual(['VIP']);
  });

  it('keeps the Gift Strength in Unity as the reward of Alliance Mobilization', () => {
    expect(items().find('gift-strength-in-unity')).toMatchObject({
      name: 'Gift Strength in Unity',
      category: 'Gift',
    });
  });

  it('has one Hero Gear Material item for each hero gear rarity, with an icon', () => {
    const rarities = ['common', 'uncommon', 'rare', 'epic', 'mythic'];
    for (const rarity of rarities) {
      const item = items().find(`${rarity}-hero-gear`)!;
      expect(item.name).toBe(`${rarity[0].toUpperCase()}${rarity.slice(1)} Hero Gear`);
      expect(item.category).toBe('Hero Gear Material');
      expect(item.img).toBe(`/images/items/${rarity}-hero-gear.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
      expect(item.sources).toEqual([]);
    }
  });
});

describe('Activeness', () => {
  it('is an item of the Others category, with an icon, for the activeness of the Daily Missions', () => {
    const activeness = items().find('activeness')!;
    expect(activeness).toMatchObject({
      name: 'Activeness',
      category: 'Others',
      img: '/images/items/activeness.png',
      sources: ['Daily Missions'],
    });
    expect(existsSync(join(__dirname, '../../images/items/activeness.png'))).toBe(true);
  });
});

describe('Custom Resource Chest icons', () => {
  it('gives each Lv.1 to Lv.3 chest, secured or not, an icon of its own', () => {
    for (const level of [1, 2, 3]) {
      for (const prefix of ['custom', 'custom-secured']) {
        const item = items().find(`lv-${level}-${prefix}-resource-chest`)!;
        expect(item.img).toBe(`/images/items/${item.id}.png`);
        expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
      }
    }
  });
});

describe('Battle Commendation Custom Chests', () => {
  const chests = items()
    .get()
    .filter((i) => i.id.startsWith('battle-commendation-custom-chest'));

  it('has one chest for each generation from 2 to 19, with its own icon', () => {
    expect(chests.map((c) => c.id)).toEqual(
      Array.from({ length: 18 }, (_, n) => `battle-commendation-custom-chest-gen-${n + 2}`),
    );
    for (const [n, chest] of chests.entries()) {
      expect(chest.name).toBe(`Battle Commendation Custom Chest - Gen ${n + 2} Hero`);
      expect(chest.category).toBe('Chest');
      expect(chest.sources).toEqual(['State of Power']);
      expect(chest.img).toBe(`/images/items/${chest.id}.png`);
      expect(existsSync(join(__dirname, '../..', chest.img))).toBe(true);
    }
  });

  it('has no generic Gen Hero chest any more', () => {
    expect(items().find('battle-commendation-custom-chest-gen-hero')).toBeUndefined();
  });
});

describe('Hero XP packs', () => {
  it('has a 1k, 5k, 10k, and 50k Hero XP item in Hero Items, each with its own icon', () => {
    for (const [size, amount] of [
      ['1k', '1,000'],
      ['5k', '5,000'],
      ['10k', '10,000'],
      ['50k', '50,000'],
    ]) {
      const item = items().find(`hero-xp-${size}`)!;
      expect(item.name).toBe(`${size} Hero XP`);
      expect(item.category).toBe('Hero Items');
      expect(item.description).toBe(`A pack of ${amount} Hero XP.`);
      expect(item.img).toBe(`/images/items/hero-xp-${size}.png`);
      expect(existsSync(join(__dirname, '../..', item.img))).toBe(true);
    }
  });
});

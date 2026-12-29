import { buildings } from '@/modules/buildings';
import { items } from '@/modules/items';
import {
  DevelopmentIndexRewardQuery,
  developmentIndexRewards,
  wishes,
  WishQuery,
  wishShop,
  WishShopQuery,
} from '@/modules/wish-shop';
import { testQueryBaseContract } from '../helpers';

testQueryBaseContract('wishShop', () => wishShop());

describe('WishShopQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = wishShop().get().slice(0, 1);
    expect(new WishShopQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new WishShopQuery().count()).toBeGreaterThan(0);
  });

  it('has a section for each of the fourteen entertainment buildings and a general shop', () => {
    expect(wishShop().count()).toBe(15);
    expect(wishShop().buildings().count()).toBe(14);
    expect(
      wishShop()
        .buildings()
        .get()
        .map((s) => s.buildingId),
    ).toEqual([
      'the-bakery',
      'the-vinyl-shop',
      'tea-milk-shop',
      'cinema',
      'cafe',
      'gym',
      'farm',
      'yoga-studio',
      'climbing-gym',
      'ski-resort',
      'parking-lot',
      'gaming-parlor',
      'bunjee-tower',
      'swimming-pool',
    ]);
    expect(
      wishShop()
        .general()
        .get()
        .map((s) => s.id),
    ).toEqual(['general']);
  });

  it('resolves every entry to an item', () => {
    for (const section of wishShop().get()) {
      for (const entry of section.entries) {
        expect(items().find(entry.itemId)).toBeDefined();
      }
    }
  });
});

describe('building sections', () => {
  it('never refresh and match the first level cost of the building', () => {
    for (const section of wishShop().buildings().get()) {
      const building = buildings().find(section.buildingId!)!;
      expect(section.name).toBe(building.name);
      expect(section.refresh).toBe('never');
      expect(section.entries).toEqual(
        building.levels[0].cost!.map((c) => ({
          itemId: c.itemId,
          sigilCost: c.pricePerItem,
          limit: c.count,
        })),
      );
      for (const entry of section.entries) {
        expect(items().find(entry.itemId)!.category).toBe('Furniture');
      }
    }
  });

  it('prices The Bakery pieces', () => {
    const bakery = wishShop().find('the-bakery')!;
    expect(bakery.entries[0]).toEqual({
      itemId: 'the-bakery-blueprint',
      sigilCost: 3000,
      limit: 1,
    });
    expect(bakery.entries.find((e) => e.itemId === 'table-and-chair-set')).toEqual({
      itemId: 'table-and-chair-set',
      sigilCost: 1000,
      limit: 2,
    });
  });

  it('prices a shared piece for each building that uses it', () => {
    const counterPrice = (id: string) =>
      wishShop()
        .find(id)!
        .entries.find((e) => e.itemId === 'counter')!.sigilCost;
    expect(counterPrice('the-bakery')).toBe(2500);
    expect(counterPrice('tea-milk-shop')).toBe(2500);
    expect(counterPrice('cafe')).toBe(1800);
  });
});

describe('general shop', () => {
  it('refreshes weekly and lists the six goods', () => {
    const general = wishShop().find('general')!;
    expect(general.name).toBe('General Shop');
    expect(general.refresh).toBe('weekly');
    expect(general.buildingId).toBeUndefined();
    expect(general.entries).toEqual([
      { itemId: 'fire-crystal', sigilCost: 500, limit: 10 },
      { itemId: 'enhancement-xp-component-100', sigilCost: 1000, limit: 10 },
      { itemId: 'design-plans', sigilCost: 1000, limit: 5 },
      { itemId: 'polishing-solution', sigilCost: 200, limit: 10 },
      { itemId: 'speedup-general-1h', sigilCost: 800, limit: 10 },
      { itemId: 'lv-3-custom-secured-resource-chest', sigilCost: 500, limit: 50 },
    ]);
  });
});

testQueryBaseContract('developmentIndexRewards', () => developmentIndexRewards());

describe('DevelopmentIndexRewardQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = developmentIndexRewards().get().slice(0, 1);
    expect(new DevelopmentIndexRewardQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new DevelopmentIndexRewardQuery().count()).toBe(6);
  });

  it('has contiguous ranges from 1 to 9,999,999', () => {
    const tiers = developmentIndexRewards().get();
    expect(tiers[0].from).toBe(1);
    expect(tiers[tiers.length - 1].to).toBe(9_999_999);
    tiers.slice(1).forEach((tier, i) => {
      expect(tier.from).toBe(tiers[i].to + 1);
    });
  });

  it('gives the same five rewards in every tier and resolves them to items', () => {
    for (const tier of developmentIndexRewards().get()) {
      expect(tier.rewards.map((r) => r.itemId)).toEqual([
        'wish-sigil',
        'gold-key',
        'enhancement-xp-component-100',
        'treasure-box',
        'lv-2-custom-secured-resource-chest',
      ]);
      for (const reward of tier.rewards) {
        expect(items().find(reward.itemId)).toBeDefined();
      }
    }
  });

  it('matches the reward table', () => {
    const table = developmentIndexRewards()
      .get()
      .map((t) => [t.from, t.to, ...t.rewards.map((r) => r.amount)]);
    expect(table).toEqual([
      [1, 2_000_000, 1600, 1, 1, 5, 10],
      [2_000_001, 2_500_000, 1800, 1, 2, 6, 12],
      [2_500_001, 3_000_000, 2000, 1, 3, 7, 14],
      [3_000_001, 3_500_000, 2200, 1, 4, 8, 16],
      [3_500_001, 4_000_000, 2400, 1, 5, 9, 18],
      [4_000_001, 9_999_999, 2600, 1, 5, 10, 20],
    ]);
  });

  it('finds the tier of an index, including the edges of each range', () => {
    const idOf = (index: number) => developmentIndexRewards().atIndex(index).first()?.id;
    expect(idOf(1)).toBe('tier-1');
    expect(idOf(2_000_000)).toBe('tier-1');
    expect(idOf(2_000_001)).toBe('tier-2');
    expect(idOf(3_750_000)).toBe('tier-5');
    expect(idOf(4_000_001)).toBe('tier-6');
    expect(idOf(9_999_999)).toBe('tier-6');
  });

  it('finds no tier outside the ranges', () => {
    expect(developmentIndexRewards().atIndex(0).count()).toBe(0);
    expect(developmentIndexRewards().atIndex(10_000_000).count()).toBe(0);
  });
});

testQueryBaseContract('wishes', () => wishes());

describe('WishQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = wishes().get().slice(0, 1);
    expect(new WishQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new WishQuery().count()).toBe(16);
  });

  it('numbers the wishes 1 to 16 in order', () => {
    expect(
      wishes()
        .get()
        .map((w) => w.number),
    ).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(wishes().find('wish-1')!.name).toBe('Sweet Home');
    expect(wishes().findByName('A Garden Where Dreams Take Root')!.number).toBe(16);
  });

  it('points every goal at a building', () => {
    for (const wish of wishes().get()) {
      expect(buildings().find(wish.goal.buildingId)).toBeDefined();
    }
  });

  it('upgrades seven early buildings to Fire Crystal 1 and builds the nine entertainment buildings', () => {
    const early = wishes().get().slice(0, 7);
    expect(early.map((w) => w.goal.buildingId)).toEqual([
      'shelter',
      'cookhouse',
      'clinic',
      'hunters-hut',
      'sawmill',
      'coal-mine',
      'iron-mine',
    ]);
    early.forEach((w) => {
      expect(w.goal.type).toBe('upgrade');
      expect(w.goal.fireCrystalLevel).toBe(1);
    });
    expect(early[0].goal.count).toBe(8);
    expect(early.slice(1).every((w) => w.goal.count === 1)).toBe(true);
    const built = wishes().get().slice(7);
    built.forEach((w) => expect(w.goal.type).toBe('build'));
    expect(built.map((w) => w.goal.buildingId).sort()).toEqual(
      [
        'the-bakery',
        'the-vinyl-shop',
        'tea-milk-shop',
        'cinema',
        'cafe',
        'gym',
        'farm',
        'yoga-studio',
        'climbing-gym',
      ].sort(),
    );
  });

  it('finds the wish of a building', () => {
    expect(wishes().byBuilding('cafe').first()!.number).toBe(12);
    expect(wishes().byBuilding('shelter').count()).toBe(1);
    expect(wishes().byBuilding('furnace').count()).toBe(0);
  });

  it('unlocks the wishes in five groups by Fire Crystal level and delay', () => {
    const unlockOf = (n: number) => wishes().find(`wish-${n}`)!.unlocks;
    for (const n of [1, 2, 3]) expect(unlockOf(n)).toEqual({ fireCrystalLevel: 1 });
    for (const n of [4, 5, 6, 7]) {
      expect(unlockOf(n)).toEqual({
        fireCrystalLevel: 2,
        afterWishes: { from: 1, to: 3, delayDays: 1 },
      });
    }
    for (const n of [8, 9, 10]) {
      expect(unlockOf(n)).toEqual({
        fireCrystalLevel: 3,
        afterWishes: { from: 4, to: 7, delayDays: 3 },
      });
    }
    for (const n of [11, 12, 13]) {
      expect(unlockOf(n)).toEqual({
        fireCrystalLevel: 4,
        afterWishes: { from: 8, to: 10, delayDays: 3 },
      });
    }
    for (const n of [14, 15, 16]) {
      expect(unlockOf(n)).toEqual({
        fireCrystalLevel: 5,
        afterWishes: { from: 11, to: 13, delayDays: 3 },
      });
    }
  });

  it('gives Gems, one special reward, Wish Sigils, Treasure Boxes, and Lv.2 chests in every wish', () => {
    for (const wish of wishes().get()) {
      expect(wish.rewards).toHaveLength(5);
      expect(wish.rewards[0]).toEqual({ itemId: 'gems', amount: 1000 });
      expect(wish.rewards[2].itemId).toBe('wish-sigil');
      expect(wish.rewards[3]).toEqual({ itemId: 'treasure-box', amount: 10 });
      expect(wish.rewards[4]).toEqual({
        itemId: 'lv-2-custom-secured-resource-chest',
        amount: 20,
      });
      for (const reward of wish.rewards) {
        expect(items().find(reward.itemId)).toBeDefined();
      }
    }
  });

  it('gives the special reward of each wish', () => {
    expect(
      wishes()
        .get()
        .map((w) => [w.rewards[1].itemId, w.rewards[1].amount]),
    ).toEqual([
      ['polishing-solution', 20],
      ['design-plans', 5],
      ['chief-gear-materials-chest', 5],
      ['charm-guide', 10],
      ['charm-design', 10],
      ['design-plans', 10],
      ['chief-gear-materials-chest', 5],
      ['chief-gear-materials-chest', 5],
      ['lucky-hero-gear-chest', 5],
      ['random-chief-charm-material-chest', 5],
      ['mythic-general-hero-shard', 5],
      ['pet-advancement-materials-custom-chest', 3],
      ['essence-stones', 5],
      ['common-expert-sigil', 5],
      ['random-chief-charm-material-chest', 5],
      ['sail-of-conquest', 5],
    ]);
  });

  it('gives 500, 1000, and 1500 Wish Sigils by group, 19,000 in all', () => {
    const sigils = wishes()
      .get()
      .map((w) => w.rewards[2].amount);
    expect(sigils).toEqual([
      500, 500, 500, 1000, 1000, 1000, 1000, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500,
    ]);
    expect(sigils.reduce((a, b) => a + b, 0)).toBe(19_000);
  });
});

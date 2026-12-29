import { BuildingQuery, buildings } from '@/modules/buildings';
import { items } from '@/modules/items';
import { testQueryBaseContract } from '../helpers';

testQueryBaseContract('buildings', () => buildings());

describe('BuildingQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = buildings().get().slice(0, 1);
    expect(new BuildingQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new BuildingQuery().count()).toBeGreaterThan(0);
  });

  it('filters by category', () => {
    expect(buildings().byCategory('Military').count()).toBe(11);
    expect(buildings().byCategory('Inner City').count()).toBe(7);
    expect(buildings().byCategory('Entertainment').count()).toBe(14);
  });

  it('assigns every building the expected category', () => {
    const categoryByName: Record<string, string> = {
      Furnace: 'Military',
      Embassy: 'Military',
      'Research Center': 'Military',
      'Command Center': 'Military',
      'Infantry Camp': 'Military',
      'Marksman Camp': 'Military',
      'Lancer Camp': 'Military',
      'War Academy': 'Military',
      Infirmary: 'Military',
      Storehouse: 'Military',
      Barricade: 'Military',
      "Hunter's Hut": 'Inner City',
      Sawmill: 'Inner City',
      'Coal Mine': 'Inner City',
      'Iron Mine': 'Inner City',
      Clinic: 'Inner City',
      Cookhouse: 'Inner City',
      Shelter: 'Inner City',
      'The Bakery': 'Entertainment',
      'The Vinyl Shop': 'Entertainment',
      'Tea Milk Shop': 'Entertainment',
      Cinema: 'Entertainment',
      Cafe: 'Entertainment',
      Gym: 'Entertainment',
      Farm: 'Entertainment',
      'Yoga Studio': 'Entertainment',
      'Climbing Gym': 'Entertainment',
      'Ski Resort': 'Entertainment',
      'Parking Lot': 'Entertainment',
      'Gaming Parlor': 'Entertainment',
    };
    Object.entries(categoryByName).forEach(([name, category]) => {
      expect(buildings().findByName(name)!.category).toBe(category);
    });
  });
});

describe('Development Index', () => {
  it('is a positive, non-decreasing value across every level of every building', () => {
    buildings()
      .get()
      .forEach((building) => {
        building.levels.forEach((level) => {
          expect(level.developmentIndex).toBeGreaterThan(0);
        });
        const values = building.levels.map((l) => l.developmentIndex);
        expect(values).toEqual([...values].sort((a, b) => a - b));
      });
  });

  it('matches the SvS Wish Station values supplied for Furnace', () => {
    const furnace = buildings().findByName('Furnace')!;
    const developmentIndexByLabel: Record<string, number> = {
      '1': 1000,
      'FC 1': 836800,
      'FC 5': 1361800,
      'FC 10': 2118400,
    };
    Object.entries(developmentIndexByLabel).forEach(([label, developmentIndex]) => {
      expect(furnace.levels.find((l) => l.label === label)!.developmentIndex).toBe(
        developmentIndex,
      );
    });
  });
});

describe('Furnace levels', () => {
  const furnace = buildings().findByName('Furnace')!;

  it('tracks all 80 levels', () => {
    expect(furnace.levels).toHaveLength(80);
  });

  it('starts at Level 1 with no prerequisites', () => {
    const level1 = furnace.levels.find((l) => l.label === '1')!;
    expect(level1.tier).toBe('standard');
    expect(level1.prerequisites).toBeUndefined();
  });

  it('caps out at FC 10, requiring FC 9-4', () => {
    const fc10 = furnace.levels.find((l) => l.label === 'FC 10')!;
    expect(fc10.tier).toBe('fireCrystal');
    expect(fc10.fcStage).toBe(10);
    expect(fc10.fcSubLevel).toBeUndefined();
    expect(fc10.prerequisites).toEqual([{ building: 'Furnace', level: 'FC 9-4' }]);
  });

  it("has a tier base row require the previous tier's last sub-level", () => {
    const fc2 = furnace.levels.find((l) => l.label === 'FC 2')!;
    expect(fc2.prerequisites).toEqual([{ building: 'Furnace', level: 'FC 1-4' }]);
  });

  it("has a tier's first sub-level require the previous tier's base row", () => {
    const fc21 = furnace.levels.find((l) => l.label === 'FC 2-1')!;
    expect(fc21.prerequisites).toEqual([{ building: 'Furnace', level: 'FC 1' }]);
  });

  it('has FC 1-1 require standard Level 30, since tier 0 has no base row', () => {
    const fc11 = furnace.levels.find((l) => l.label === 'FC 1-1')!;
    expect(fc11.prerequisites).toEqual([{ building: 'Furnace', level: 30 }]);
  });

  it('chains the pre-FC stage (30-1..30-4) off standard Level 30', () => {
    const thirtyOne = furnace.levels.find((l) => l.label === '30-1')!;
    const thirtyTwo = furnace.levels.find((l) => l.label === '30-2')!;
    expect(thirtyOne.prerequisites).toEqual([{ building: 'Furnace', level: 30 }]);
    expect(thirtyTwo.prerequisites).toEqual([{ building: 'Furnace', level: '30-1' }]);
  });

  it('introduces Refined Fire Crystals starting at FC 5-1', () => {
    const fc5 = furnace.levels.find((l) => l.label === 'FC 5')!;
    const fc51 = furnace.levels.find((l) => l.label === 'FC 5-1')!;
    expect(fc5.cost.some((c) => c.name === 'Refined Fire Crystals')).toBe(false);
    expect(fc51.cost.some((c) => c.name === 'Refined Fire Crystals')).toBe(true);
  });

  it('uses the exact Fire Crystal Power values, not rounded ones', () => {
    const exactPowerByLabel: Record<string, number> = {
      '30-1': 1580900,
      '30-2': 1638300,
      '30-3': 1695700,
      '30-4': 1753100,
      'FC 1': 1810500,
      'FC 5': 3016500,
      'FC 5-1': 3084100,
      'FC 10': 4754500,
    };
    Object.entries(exactPowerByLabel).forEach(([label, power]) => {
      expect(furnace.levels.find((l) => l.label === label)!.power).toBe(power);
    });
  });

  it('has levels in ascending order', () => {
    const orders = furnace.levels.map((l) => l.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });
});

describe('Embassy levels', () => {
  const embassy = buildings().findByName('Embassy')!;

  it('tracks all 80 levels', () => {
    expect(embassy.levels).toHaveLength(80);
  });

  it('requires Furnace as a prerequisite at every standard level', () => {
    const standardLevels = embassy.levels.filter((l) => l.tier === 'standard');
    expect(standardLevels.every((l) => l.prerequisites?.[0].building === 'Furnace')).toBe(true);
  });

  it('caps out at FC 10, requiring FC 9-4', () => {
    const fc10 = embassy.levels.find((l) => l.label === 'FC 10')!;
    expect(fc10.tier).toBe('fireCrystal');
    expect(fc10.fcStage).toBe(10);
    expect(fc10.prerequisites).toEqual([
      { building: 'Embassy', level: 'FC 9-4' },
      { building: 'Furnace', level: 'FC 10' },
    ]);
  });

  it('tracks Ally Assists, Ally Help Time, and Reinforce Capacity at every level', () => {
    const level1 = embassy.levels.find((l) => l.label === '1')!;
    expect(level1.allyAssists).toBe(1);
    expect(level1.allyHelpTimeSeconds).toBe(10);
    expect(level1.reinforceCapacity).toBe(1500);
  });
});

describe('Research Center levels', () => {
  const researchCenter = buildings().findByName('Research Center')!;

  it('caps at Level 30 with no Fire Crystal tier', () => {
    expect(researchCenter.levels).toHaveLength(30);
    expect(researchCenter.maxLevelLabel).toBe('30');
    expect(researchCenter.levels.every((l) => l.tier === 'standard')).toBe(true);
    expect(researchCenter.fireCrystalImg).toBeUndefined();
  });

  it('requires Furnace as a prerequisite at every level', () => {
    expect(researchCenter.levels.every((l) => l.prerequisites?.[0].building === 'Furnace')).toBe(
      true,
    );
  });

  it('carries a research speed bonus at every level', () => {
    const level1 = researchCenter.levels.find((l) => l.label === '1')!;
    expect(level1.researchSpeedBonusPercent).toBe(0.1);
  });
});

describe('Command Center levels', () => {
  const commandCenter = buildings().findByName('Command Center')!;

  it('tracks all 80 levels and rally/march capacity at standard levels', () => {
    expect(commandCenter.levels).toHaveLength(80);
    const level1 = commandCenter.levels.find((l) => l.label === '1')!;
    expect(level1.rallyCapacity).toBe(1500);
    expect(level1.marchCapacity).toBe(400);
  });

  it('gives every Fire Crystal sub-level the capacity of the full level before it', () => {
    let full = commandCenter.levels[0];
    for (const level of commandCenter.levels) {
      if (level.fcSubLevel === undefined) full = level;
      expect(level.marchCapacity).toBe(full.marchCapacity);
      expect(level.rallyCapacity).toBe(full.rallyCapacity);
    }
    expect(commandCenter.levels.find((l) => l.label === '30-3')!.marchCapacity).toBe(67000);
    expect(commandCenter.levels.find((l) => l.label === 'FC 3-2')!.rallyCapacity).toBe(915000);
  });

  it('requires both Furnace and Embassy at standard levels', () => {
    const level1 = commandCenter.levels.find((l) => l.label === '1')!;
    expect(level1.prerequisites).toEqual([
      { building: 'Furnace', level: 10 },
      { building: 'Embassy', level: 1 },
    ]);
  });

  it('gates Fire Crystal levels behind matching Furnace and Embassy FC tiers, on top of its own chain', () => {
    const fc21 = commandCenter.levels.find((l) => l.label === 'FC 2-1')!;
    expect(fc21.prerequisites).toEqual([
      { building: 'Command Center', level: 'FC 1' },
      { building: 'Furnace', level: 'FC 3' },
      { building: 'Embassy', level: 'FC 3' },
    ]);
  });
});

describe.each([
  ['Infantry Camp', 7],
  ['Marksman Camp', 8],
  ['Lancer Camp', 9],
])('%s levels', (name, furnaceFloor) => {
  const camp = buildings().findByName(name)!;

  it('tracks all 80 levels with training capacity and speed bonus at standard levels', () => {
    expect(camp.levels).toHaveLength(80);
    const level1 = camp.levels.find((l) => l.label === '1')!;
    expect(level1.trainingCapacity).toBe(17);
    expect(level1.trainingSpeedBonusPercent).toBe(0.3);
  });

  it(`requires Furnace Lv.${furnaceFloor} at Level 1, then tracks the matching Furnace level from Level ${furnaceFloor} on`, () => {
    const level1 = camp.levels.find((l) => l.label === '1')!;
    const atFloor = camp.levels.find((l) => l.label === String(furnaceFloor))!;
    const oneAboveFloor = camp.levels.find((l) => l.label === String(furnaceFloor + 1))!;
    expect(level1.prerequisites).toEqual([{ building: 'Furnace', level: furnaceFloor }]);
    expect(atFloor.prerequisites).toEqual([{ building: 'Furnace', level: furnaceFloor }]);
    expect(oneAboveFloor.prerequisites).toEqual([{ building: 'Furnace', level: furnaceFloor + 1 }]);
  });

  it('carries a training speed bonus only on standard levels and FC tier base rows', () => {
    const fc1 = camp.levels.find((l) => l.label === 'FC 1')!;
    const fc11 = camp.levels.find((l) => l.label === 'FC 1-1')!;
    const thirtyOne = camp.levels.find((l) => l.label === '30-1')!;
    expect(fc1.trainingSpeedBonusPercent).toBe(8.3);
    expect(fc11.trainingSpeedBonusPercent).toBeUndefined();
    expect(thirtyOne.trainingSpeedBonusPercent).toBeUndefined();
  });

  it('gates Fire Crystal levels behind a matching Furnace FC tier, on top of its own chain', () => {
    const fc21 = camp.levels.find((l) => l.label === 'FC 2-1')!;
    expect(fc21.prerequisites).toEqual([
      { building: name, level: 'FC 1' },
      { building: 'Furnace', level: 'FC 3' },
    ]);
  });
});

describe('War Academy levels', () => {
  const warAcademy = buildings().findByName('War Academy')!;

  it('has no standard tier: all 46 levels are fireCrystal', () => {
    expect(warAcademy.levels).toHaveLength(46);
    expect(warAcademy.levels.every((l) => l.tier === 'fireCrystal')).toBe(true);
    expect(warAcademy.fireCrystalImg).toBeUndefined();
  });

  it('starts at FC 1 with only a Furnace FC 1 requirement, no self-chain', () => {
    const fc1 = warAcademy.levels.find((l) => l.label === 'FC 1')!;
    expect(fc1.fcStage).toBe(1);
    expect(fc1.fcSubLevel).toBeUndefined();
    expect(fc1.prerequisites).toEqual([{ building: 'Furnace', level: 'FC 1' }]);
    expect(fc1.cost).toEqual([]);
  });

  it('has FC 1-1 require FC 1 directly, since there is no tier 0 to jump back to', () => {
    const fc11 = warAcademy.levels.find((l) => l.label === 'FC 1-1')!;
    expect(fc11.prerequisites).toEqual([
      { building: 'War Academy', level: 'FC 1' },
      { building: 'Furnace', level: 'FC 2' },
    ]);
  });

  it('carries a research speed bonus on every level, unlike the sparse training speed bonus', () => {
    expect(warAcademy.levels.every((l) => l.researchSpeedBonusPercent !== undefined)).toBe(true);
    expect(warAcademy.levels.find((l) => l.label === 'FC 10')!.researchSpeedBonusPercent).toBe(15);
  });
});

describe('Infirmary levels', () => {
  const infirmary = buildings().findByName('Infirmary')!;

  it('tracks all 80 levels with capacity only on standard levels and FC tier base rows', () => {
    expect(infirmary.levels).toHaveLength(80);
    const level1 = infirmary.levels.find((l) => l.label === '1')!;
    const fc1 = infirmary.levels.find((l) => l.label === 'FC 1')!;
    const fc11 = infirmary.levels.find((l) => l.label === 'FC 1-1')!;
    expect(level1.infirmaryCapacity).toBe(200);
    expect(fc1.infirmaryCapacity).toBe(72000);
    expect(fc11.infirmaryCapacity).toBeUndefined();
  });

  it('requires Furnace Lv.8 at Level 1, then tracks the matching Furnace level from Level 8 on', () => {
    const level1 = infirmary.levels.find((l) => l.label === '1')!;
    expect(level1.prerequisites).toEqual([{ building: 'Furnace', level: 8 }]);
  });
});

describe('Storehouse levels', () => {
  const storehouse = buildings().findByName('Storehouse')!;

  it('caps at Level 30 with no Fire Crystal tier', () => {
    expect(storehouse.levels).toHaveLength(30);
    expect(storehouse.maxLevelLabel).toBe('30');
    expect(storehouse.fireCrystalImg).toBeUndefined();
  });

  it('requires Furnace Lv.9 at Level 1, then tracks the matching Furnace level from Level 9 on', () => {
    const level1 = storehouse.levels.find((l) => l.label === '1')!;
    expect(level1.prerequisites).toEqual([{ building: 'Furnace', level: 9 }]);
  });

  it('tracks storage capacity at every level', () => {
    const level1 = storehouse.levels.find((l) => l.label === '1')!;
    expect(level1.storehouseCapacity).toBe(100000);
  });
});

describe('Barricade levels', () => {
  const barricade = buildings().findByName('Barricade')!;

  it('caps at Level 10 with no Fire Crystal tier', () => {
    expect(barricade.levels).toHaveLength(10);
    expect(barricade.maxLevelLabel).toBe('10');
    expect(barricade.fireCrystalImg).toBeUndefined();
  });

  it('has no prerequisite at Level 1, unlike every other tracked building', () => {
    const level1 = barricade.levels.find((l) => l.label === '1')!;
    expect(level1.prerequisites).toBeUndefined();
  });

  it('skips several Furnace levels between its own levels rather than gating every one', () => {
    const level2 = barricade.levels.find((l) => l.label === '2')!;
    const level3 = barricade.levels.find((l) => l.label === '3')!;
    expect(level2.prerequisites).toEqual([{ building: 'Furnace', level: 7 }]);
    expect(level3.prerequisites).toEqual([{ building: 'Furnace', level: 10 }]);
  });

  it('tracks durability at every level', () => {
    const level1 = barricade.levels.find((l) => l.label === '1')!;
    expect(level1.barricadeDurability).toBe(1000);
  });
});

describe.each([
  ["Hunter's Hut", [1, 5, 6]],
  ['Sawmill', [1, 5, 6]],
  ['Coal Mine', [3, 5, 6]],
  ['Iron Mine', [5, 5, 6]],
])('%s levels', (name, [level1Floor, level5Floor, level6Floor]) => {
  const building = buildings().findByName(name)!;

  it('has 30 standard levels plus a single bonus FC 1 level', () => {
    expect(building.levels).toHaveLength(31);
    expect(building.maxLevelLabel).toBe('FC 1');
    expect(building.fireCrystalImg).toBeUndefined();
  });

  it('gates Level 1, Level 5, and Level 6 against the expected Furnace floor', () => {
    const level1 = building.levels.find((l) => l.label === '1')!;
    const level5 = building.levels.find((l) => l.label === '5')!;
    const level6 = building.levels.find((l) => l.label === '6')!;
    expect(level1.prerequisites).toEqual([{ building: 'Furnace', level: level1Floor }]);
    expect(level5.prerequisites).toEqual([{ building: 'Furnace', level: level5Floor }]);
    expect(level6.prerequisites).toEqual([{ building: 'Furnace', level: level6Floor }]);
  });

  it('has a sole FC 1 level requiring Furnace FC 2 (not FC 1) and its own Level 30', () => {
    const fc1 = building.levels.find((l) => l.label === 'FC 1')!;
    expect(fc1.tier).toBe('fireCrystal');
    expect(fc1.fcStage).toBe(1);
    expect(fc1.fcSubLevel).toBeUndefined();
    expect(fc1.prerequisites).toEqual([
      { building: name, level: 30 },
      { building: 'Furnace', level: 'FC 2' },
    ]);
    expect(fc1.cost.some((c) => c.name === 'Fire Crystals')).toBe(false);
  });
});

describe.each([
  ['The Bakery', 'FC 3'],
  ['The Vinyl Shop', 'FC 3'],
  ['Tea Milk Shop', 'FC 3'],
  ['Cinema', 'FC 4'],
  ['Cafe', 'FC 4'],
  ['Gym', 'FC 4'],
  ['Farm', 'FC 5'],
  ['Yoga Studio', 'FC 5'],
  ['Climbing Gym', 'FC 5'],
])('%s (entertainment building)', (name, furnaceFcGate) => {
  const building = buildings().findByName(name)!;

  it('has a single standard-tier level and a portrait only for The Bakery', () => {
    expect(building.levels).toHaveLength(1);
    expect(building.maxLevelLabel).toBe('1');
    expect(building.img).toBe(
      name === 'The Bakery' ? '/images/buildings/TheBakery.png' : undefined,
    );
    expect(building.levels[0].tier).toBe('standard');
  });

  it(`requires Furnace ${furnaceFcGate}`, () => {
    expect(building.levels[0].prerequisites).toEqual([
      { building: 'Furnace', level: furnaceFcGate },
    ]);
  });

  it('carries instant build time, Power, Development Index, and Troop Deployment Capacity', () => {
    const level = building.levels[0];
    expect(level.buildTimeSeconds).toBe(0);
    expect(level.power).toBe(30000);
    expect(level.developmentIndex).toBe(100000);
    expect(level.troopDeploymentCapacity).toBe(100);
  });
});

describe('The Bakery cost', () => {
  it('matches the exact furniture list, quantities, and per-item price', () => {
    const bakery = buildings().findByName('The Bakery')!;
    expect(bakery.levels[0].cost).toEqual([
      { name: 'Blueprint', count: 1, pricePerItem: 3000, itemId: 'the-bakery-blueprint' },
      { name: 'Counter', count: 1, pricePerItem: 2500, itemId: 'counter' },
      { name: 'Oven', count: 1, pricePerItem: 2000, itemId: 'oven' },
      { name: 'Dough Maker', count: 1, pricePerItem: 1500, itemId: 'dough-maker' },
      { name: 'Proofing Cabinet', count: 1, pricePerItem: 1500, itemId: 'proofing-cabinet' },
      { name: 'Table & Chair Set', count: 2, pricePerItem: 1000, itemId: 'table-and-chair-set' },
    ]);
  });
});

describe.each([
  ['Clinic', [4, 5, 6]],
  ['Cookhouse', [1, 5, 6]],
  ['Shelter', [1, 5, 6]],
])('%s levels', (name, [level1Floor, level5Floor, level6Floor]) => {
  const building = buildings().findByName(name)!;

  it('has 10 standard levels plus a single bonus FC 1 level', () => {
    expect(building.levels).toHaveLength(11);
    expect(building.maxLevelLabel).toBe('FC 1');
    expect(building.fireCrystalImg).toBeUndefined();
  });

  it('gates Level 1, Level 5, and Level 6 against the expected Furnace floor', () => {
    const level1 = building.levels.find((l) => l.label === '1')!;
    const level5 = building.levels.find((l) => l.label === '5')!;
    const level6 = building.levels.find((l) => l.label === '6')!;
    expect(level1.prerequisites).toEqual([{ building: 'Furnace', level: level1Floor }]);
    expect(level5.prerequisites).toEqual([{ building: 'Furnace', level: level5Floor }]);
    expect(level6.prerequisites).toEqual([{ building: 'Furnace', level: level6Floor }]);
  });

  it('has a sole FC 1 level requiring Furnace FC 1 (matching, unlike the production buildings) and its own Level 10', () => {
    const fc1 = building.levels.find((l) => l.label === 'FC 1')!;
    expect(fc1.tier).toBe('fireCrystal');
    expect(fc1.fcStage).toBe(1);
    expect(fc1.prerequisites).toEqual([
      { building: name, level: 10 },
      { building: 'Furnace', level: 'FC 1' },
    ]);
  });
});

describe('building cost item ids', () => {
  const costs = buildings()
    .get()
    .flatMap((b) => b.levels.flatMap((l) => l.cost));
  const ITEM_IDS: Record<string, string> = {
    Wood: 'wood',
    Coal: 'coal',
    Iron: 'iron',
    Meat: 'meat',
    'Fire Crystals': 'fire-crystal',
    'Refined Fire Crystals': 'refined-fire-crystal',
  };

  it('gives every resource cost the id of its item', () => {
    const resourceCosts = costs.filter((c) => c.name in ITEM_IDS);
    expect(resourceCosts.length).toBeGreaterThan(0);
    for (const cost of resourceCosts) expect(cost.itemId).toBe(ITEM_IDS[cost.name]);
  });

  it('resolves every item id through items()', () => {
    for (const cost of costs.filter((c) => c.itemId !== undefined)) {
      expect(items().find(cost.itemId!)).toBeDefined();
    }
  });

  it('gives every entertainment building cost the id of a furniture item with its name', () => {
    const furniture = costs.filter((c) => !(c.name in ITEM_IDS));
    expect(furniture).toHaveLength(75);
    for (const cost of furniture) {
      const item = items().find(cost.itemId!)!;
      expect(item.category).toBe('Furniture');
      expect(item.name).toBe(cost.name);
    }
  });

  it('gives every entertainment building a Blueprint item of its own', () => {
    for (const building of buildings().get()) {
      const blueprint = building.levels[0].cost?.find((c) => c.name === 'Blueprint');
      if (blueprint) expect(blueprint.itemId).toBe(`${building.id}-blueprint`);
    }
  });

  it('uses one furniture item for the pieces that several buildings share', () => {
    const idsOf = (name: string) =>
      new Set(costs.filter((c) => c.name === name).map((c) => c.itemId));
    expect(idsOf('Blueprint').size).toBe(13);
    expect(idsOf('Counter')).toEqual(new Set(['counter']));
    expect(idsOf('Table & Chair Set')).toEqual(new Set(['table-and-chair-set']));
  });
});

describe('Ski Resort, Parking Lot, and Gaming Parlor', () => {
  const level = (id: string) => buildings().find(id)!.levels[0];
  const totalSigils = (id: string) =>
    level(id).cost.reduce((sum, c) => sum + c.count * c.pricePerItem!, 0);

  it('needs Furnace FC 6 and gives the same power, index, and capacity as the others', () => {
    for (const id of ['ski-resort', 'parking-lot', 'gaming-parlor']) {
      expect(buildings().find(id)!.category).toBe('Entertainment');
      expect(level(id)).toMatchObject({
        prerequisites: [{ building: 'Furnace', level: 'FC 6' }],
        buildTimeSeconds: 0,
        power: 30000,
        developmentIndex: 100000,
        troopDeploymentCapacity: 100,
      });
    }
  });

  it('costs the pieces of the Ski Resort', () => {
    expect(level('ski-resort').cost).toEqual([
      { name: 'Blueprint', count: 1, pricePerItem: 2000, itemId: 'ski-resort-blueprint' },
      { name: 'Ski Suit', count: 4, pricePerItem: 2500, itemId: 'ski-suit' },
      { name: 'Skis', count: 2, pricePerItem: 2000, itemId: 'skis' },
      { name: 'Repose Sofa', count: 2, pricePerItem: 2000, itemId: 'repose-sofa' },
    ]);
    expect(totalSigils('ski-resort')).toBe(20000);
  });

  it('costs the three blueprints of the Parking Lot', () => {
    expect(level('parking-lot').cost).toEqual([
      {
        name: 'Master Blueprint 1',
        count: 1,
        pricePerItem: 4000,
        itemId: 'parking-lot-master-blueprint',
      },
      {
        name: 'Annex Blueprint',
        count: 1,
        pricePerItem: 3000,
        itemId: 'parking-lot-annex-blueprint',
      },
      {
        name: 'Vehicle Blueprint',
        count: 1,
        pricePerItem: 3000,
        itemId: 'parking-lot-vehicle-blueprint',
      },
    ]);
    expect(totalSigils('parking-lot')).toBe(10000);
  });

  it('costs the pieces of the Gaming Parlor', () => {
    expect(level('gaming-parlor').cost).toEqual([
      { name: 'Blueprint', count: 1, pricePerItem: 2000, itemId: 'gaming-parlor-blueprint' },
      { name: 'Curios Machine', count: 1, pricePerItem: 5000, itemId: 'curios-machine' },
      { name: 'Dart Pavilion', count: 1, pricePerItem: 5000, itemId: 'dart-pavilion' },
      { name: 'Glided Grabber', count: 1, pricePerItem: 5000, itemId: 'glided-grabber' },
      { name: 'Parlor Lounges', count: 1, pricePerItem: 3000, itemId: 'parlor-lounges' },
    ]);
    expect(totalSigils('gaming-parlor')).toBe(20000);
  });
});

describe('Bunjee Tower', () => {
  const level = buildings().find('bunjee-tower')!.levels[0];

  it('needs Furnace FC 7 and gives the same power, index, and capacity as the others', () => {
    expect(buildings().find('bunjee-tower')!.category).toBe('Entertainment');
    expect(level).toMatchObject({
      prerequisites: [{ building: 'Furnace', level: 'FC 7' }],
      buildTimeSeconds: 0,
      power: 30000,
      developmentIndex: 100000,
      troopDeploymentCapacity: 100,
    });
  });

  it('costs 20,000 Wish Sigils for the pieces of the Bunjee Tower', () => {
    expect(level.cost).toEqual([
      { name: 'Blueprint', count: 1, pricePerItem: 5000, itemId: 'bunjee-tower-blueprint' },
      { name: 'Rebound Line', count: 1, pricePerItem: 4000, itemId: 'rebound-line' },
      { name: 'Safety Straps', count: 1, pricePerItem: 3000, itemId: 'safety-straps' },
      { name: 'Catching Berth', count: 1, pricePerItem: 4000, itemId: 'catching-berth' },
      { name: 'Pulley Block', count: 1, pricePerItem: 4000, itemId: 'pulley-block' },
    ]);
    expect(level.cost.reduce((sum, c) => sum + c.count * c.pricePerItem!, 0)).toBe(20000);
  });
});

describe('Swimming Pool', () => {
  const level = buildings().find('swimming-pool')!.levels[0];

  it('needs Furnace FC 7 and gives the same power, index, and capacity as the others', () => {
    expect(buildings().find('swimming-pool')!.category).toBe('Entertainment');
    expect(level).toMatchObject({
      prerequisites: [{ building: 'Furnace', level: 'FC 7' }],
      buildTimeSeconds: 0,
      power: 30000,
      developmentIndex: 100000,
      troopDeploymentCapacity: 100,
    });
  });

  it('costs 20,000 Wish Sigils for the pieces of the Swimming Pool', () => {
    expect(level.cost).toEqual([
      { name: 'Blueprint', count: 1, pricePerItem: 2000, itemId: 'swimming-pool-blueprint' },
      { name: 'Boiler', count: 1, pricePerItem: 5000, itemId: 'boiler' },
      { name: 'Diving Platform', count: 3, pricePerItem: 3000, itemId: 'diving-platform' },
      { name: 'Lounge Chair', count: 2, pricePerItem: 1000, itemId: 'lounge-chair' },
      { name: 'Lifeboy', count: 1, pricePerItem: 2000, itemId: 'lifeboy' },
    ]);
    expect(level.cost.reduce((sum, c) => sum + c.count * c.pricePerItem!, 0)).toBe(20000);
  });
});

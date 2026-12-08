import { SkinQuery, skins } from '@/modules/skins';
import { existsSync } from 'fs';
import { join } from 'path';
import { testQueryBaseContract } from '../helpers';

testQueryBaseContract('skins', () => skins());

describe('SkinQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = skins().get().slice(0, 1);
    expect(new SkinQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new SkinQuery().count()).toBeGreaterThan(0);
  });

  it('bySkinType() filters to the given skin type', () => {
    const avatarFrames = skins().bySkinType('Avatar Frame');
    expect(avatarFrames.count()).toBe(80);
    expect(avatarFrames.get().every((s) => s.skinType === 'Avatar Frame')).toBe(true);
  });
});

describe('Skin catalog', () => {
  it('tracks 247 skins across 8 skin types', () => {
    expect(skins().count()).toBe(247);
    expect(skins().bySkinType('Avatar Frame').count()).toBe(80);
    expect(skins().bySkinType('Chat').count()).toBe(4);
    expect(skins().bySkinType('Nameplate').count()).toBe(23);
    expect(skins().bySkinType('March Skin').count()).toBe(56);
    expect(skins().bySkinType('City Skin').count()).toBe(62);
    expect(skins().bySkinType('Teleport Skin').count()).toBe(6);
    expect(skins().bySkinType('Name Card').count()).toBe(14);
    expect(skins().bySkinType('Chief Profile').count()).toBe(2);
  });

  it('parses a clean Bonus line into a structured stat/value pair', () => {
    const gildedDragonboat = skins().find('gilded-dragonboat')!;
    expect(gildedDragonboat.bonus).toEqual({
      stat: 'Troops Attack',
      statKey: 'troops-attack',
      value: '+2%',
      amount: 2,
      unit: 'percent',
    });
  });

  it('leaves bonus unset for skins with no stat bonus', () => {
    const birthdayAvatarFrame = skins().find('birthday-avatar-frame')!;
    expect(birthdayAvatarFrame.bonus).toBeUndefined();
  });

  it('distinguishes same-named skins across different skin types by id', () => {
    const gardenOfDelightsFrame = skins().find('garden-of-delights-2')!;
    const gardenOfDelightsCard = skins().find('garden-of-delights')!;
    expect(gardenOfDelightsFrame.skinType).toBe('Avatar Frame');
    expect(gardenOfDelightsCard.skinType).toBe('Name Card');
    expect(gardenOfDelightsFrame.name).toBe(gardenOfDelightsCard.name);
  });
});

const nocturnal: [string, string, string, number | undefined][] = [
  ['nocturnal-rider-3', 'Name Card', 'troops-lethality', 1.5],
  ['nocturnal-rider-2', 'Nameplate', '', undefined],
  ['nocturnal-rider', 'Avatar Frame', 'troops-defense', 2],
  ['beyond-midnight', 'March Skin', 'hunting-march-speed', 5],
  ['mystic-waltz', 'City Skin', 'troops-attack', 2],
  ['umbral-laybrinth', 'City Skin', 'troops-attack', 2],
  ['phantom-waltz', 'City Skin', 'troops-attack', 2],
  ['nightmare-mansion', 'City Skin', 'troops-attack', 2],
];
const nocturnalIds = nocturnal.map((s) => s[0]);

describe('Skins from the Halloween Special Event', () => {
  it.each(nocturnal)('has %s with its type and stat', (id, skinType, statKey, amount) => {
    const skin = skins().find(id)!;
    expect(skin.skinType).toBe(skinType);
    expect(skin.bonus?.statKey ?? '').toBe(statKey);
    expect(skin.bonus?.amount).toBe(amount);
    expect(skin.sources).toEqual(['Halloween Special Event']);
    expect(skin.description).toContain(`[${skin.name}`);
  });
});

const newSkins: [string, string, string, number | undefined][] = [
  ['miracle-wanderer', 'City Skin', 'troops-attack', 2],
  ['golden-kingdom-ruins', 'City Skin', 'troops-attack', 2],
  ['abundance-farm', 'City Skin', 'troops-attack', 2],
  ['bountiful-banqueter', 'City Skin', 'troops-attack', 2],
  ['star-cruiser', 'March Skin', 'hunting-march-speed', 5],
  ['autumn-beaver-trails', 'March Skin', 'hunting-march-speed', 5],
  ['bees-vs-beavers', 'Avatar Frame', 'troops-defense', 2],
  ['bees-vs-beavers-2', 'Nameplate', '', undefined],
  ['bees-vs-beavers-3', 'Name Card', '', undefined],
  ['starlight-haste', 'Avatar Frame', 'troops-defense', 2],
  ['starlight-haste-2', 'Nameplate', '', undefined],
];
const newSkinIds = newSkins.map((s) => s[0]);

describe('Skins added with a stat and no source', () => {
  it.each(newSkins)('has %s with its type and stat', (id, skinType, statKey, amount) => {
    const skin = skins().find(id)!;
    expect(skin.skinType).toBe(skinType);
    expect(skin.bonus?.statKey ?? '').toBe(statKey);
    expect(skin.bonus?.amount).toBe(amount);
    expect(skin.sources).toEqual([]);
    expect(skin.description).toContain(`[${skin.name} ${skinType}]`);
  });
});

describe('Skins with the stat and source stated by the package owner', () => {
  const stated: [string, string, string, number | undefined, string[]][] = [
    [
      'dancing-frostglow',
      'Teleport Skin',
      'troops-lethality',
      2,
      ['Special Events', 'Frozen Supreme Bonus'],
    ],
    ['moon-bloom-name-card', 'Name Card', 'troops-lethality', 1.5, ['Special Events']],
    ['froststar-radiance-name-card', 'Name Card', 'troops-lethality', 1.5, ['Frost Star Shop']],
    ['metal-storm', 'March Skin', 'hunting-march-speed', 5, ['Special Events']],
    ['fungal-sprite', 'March Skin', 'hunting-march-speed', 5, ['Skin Shop']],
    ['dribble-wild', 'March Skin', 'hunting-march-speed', 5, ['Special Events']],
    ['pixel-jet', 'March Skin', 'hunting-march-speed', 5, ['Special Events']],
    ['sky-strider', 'March Skin', 'hunting-march-speed', 5, ['Special Events']],
    ['celestial-wonders', 'City Skin', 'troops-attack', 2, ['Special Events']],
    ['helios-outpost', 'City Skin', '', undefined, ['Special Events']],
    ['wave-raider', 'City Skin', 'troops-attack', 2, ['Fishing Tournament']],
    ['mushroom-haven', 'City Skin', 'troops-attack', 2, ['Skin Shop']],
    [
      'adventurous-trip',
      'Avatar Frame',
      'troops-defense',
      1.5,
      ['Special Events', 'Adventure Caravan'],
    ],
    ['blooming-starlight', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['primal-vibe', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['crystal-starlight', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['joyous-surge', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['goal-time', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['bodkins-crowns', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['moon-bloom', 'Avatar Frame', 'troops-defense', 2, ['Special Events']],
    ['frigid-night', 'Chat', 'troops-health', 1.5, ['Special Events', 'Frozen Radiance Bonus']],
    ['starburst-sky', 'Chat', 'troops-health', 1.5, ['Special Events']],
    ['ocean-exploration', 'Chat', 'troops-health', 1.5, ['Fishing Tournament']],
    ['safe-haven', 'Chat', 'troops-health', 1.5, ['Special Events']],
  ];

  it.each(stated)(
    'has %s with its type, stat, and sources',
    (id, skinType, statKey, amount, sources) => {
      const skin = skins().find(id)!;
      expect(skin.skinType).toBe(skinType);
      expect(skin.bonus?.statKey ?? '').toBe(statKey);
      expect(skin.bonus?.amount).toBe(amount);
      expect(skin.bonus?.unit ?? 'percent').toBe('percent');
      expect(skin.sources).toEqual(sources);
      expect(skin.description).toContain(`[${skin.name}`);
    },
  );

  it('has no icon for the 39 new skins and an icon file for every other skin', () => {
    const iconIds = ['helios-outpost', 'phantom-waltz', 'nightmare-mansion', 'bountiful-banqueter'];
    const withoutImg = skins()
      .get()
      .filter((s) => s.img === undefined);
    expect(withoutImg.map((s) => s.id).sort()).toEqual(
      [...stated.map((s) => s[0]), ...nocturnalIds, ...newSkinIds]
        .filter((id) => !iconIds.includes(id))
        .sort(),
    );
    for (const id of iconIds) expect(skins().find(id)!.img).toBe(`/images/skins/${id}.png`);
    for (const skin of skins()
      .get()
      .filter((s) => s.img !== undefined)) {
      expect(existsSync(join(__dirname, '../..', skin.img!))).toBe(true);
    }
  });

  it('does not repeat the type Avatar Frame in the name of an Avatar Frame', () => {
    for (const skin of skins().bySkinType('Avatar Frame').get()) {
      expect(skin.name).not.toContain('Avatar Frame');
    }
    const frame = skins().find('helios-lion-avatar-frame')!;
    expect(frame.name).toBe('Helios Lion');
    expect(frame.description).toContain('[Helios Lion Avatar Frame]');
  });

  it.each([
    ['bunny-castle', 'Bunny Castle', ['Tundra Adventure']],
    ['childrens-wonderland', 'Children’s Wonderland', ['Tundra Adventure']],
    ['celestial-palace', 'Celestial Palace', ['Silver Shell']],
    ['gingerbread-house', 'Gingerbread House', ['Christmas 2023', 'Christmas 2025']],
    ['pastry-palace', 'Pastry Palace', ['1st Anniversary Event']],
    ['fantasy-circus', 'Fantasy Circus', ['Childhood Memory Festival 2024']],
    ['nimbus-citadel', 'Nimbus Citadel', ['Harvest Moon 2024']],
    ['crystal-christmas-tree', 'Crystal Christmas Tree', ['Christmas 2024']],
    ['celebratory-pudding', 'Celebratory Pudding', ['2nd Anniversary Event']],
    ['winter-wanderer', 'Winter Wanderer', ['Tundra Adventure']],
    ['gacha-rocket', 'Gacha Rocket', ['Childhood Memory Festival 2025']],
    ['icebear-saga', 'Icebear Saga', ['3rd Anniversary']],
    ['dragon-invasion', 'Dragon Invasion', ['Children’s Day 2026']],
  ])('has the permanent City Skin %s with Troops Attack +2%%', (id, name, sources) => {
    const skin = skins().find(id)!;
    expect(skin.name).toBe(name);
    expect(skin.skinType).toBe('City Skin');
    expect(skin.img).toBe(`/images/skins/${id}.png`);
    expect(skin.bonus).toEqual({
      stat: 'Troops Attack',
      statKey: 'troops-attack',
      value: '+2%',
      amount: 2,
      unit: 'percent',
    });
    expect(skin.sources).toEqual(sources);
    expect(skin.description).toBe(
      `Grants the [${name} City Skin] (Permanent). Bonus: Troops Attack +2%.`,
    );
  });

  it('does not repeat the type Name Card or Nameplate in the name of a Name Card or a Nameplate', () => {
    for (const skin of skins().bySkinType('Name Card').get()) {
      expect(skin.name).not.toContain('Name Card');
    }
    for (const skin of skins().bySkinType('Nameplate').get()) {
      expect(skin.name).not.toContain('Nameplate');
    }
    expect(skins().find('moon-bloom-name-card')!.name).toBe('Moon Bloom');
    expect(skins().find('sun-crown-nameplate')!.name).toBe('Sun Crown');
  });

  it('keeps the id and icon of the two renamed March Skins', () => {
    const adventurer = skins().find('tundra-adventure')!;
    expect(adventurer.name).toBe('Tundra Adventurer');
    expect(adventurer.img).toBe('/images/skins/tundra-adventure.png');
    expect(adventurer.description).toContain('[Tundra Adventurer March Skin]');
    expect(adventurer.description).toContain('during the Tundra Adventure event');
    const wings = skins().find('wing-of-the-icy-wind')!;
    expect(wings.name).toBe('Wings of the Icy Wind');
    expect(wings.description).toContain('[Wings of the Icy Wind March Skin]');
    expect(skins().findByName('Tundra Adventure')).toBeUndefined();
    expect(skins().findByName('Wing of the Icy Wind')).toBeUndefined();
  });
});

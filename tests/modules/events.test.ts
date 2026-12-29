import { decoration } from '@/modules/daybreak-island';
import { eventBuff } from '@/modules/event-buff';
import {
  eventRankingTables,
  events,
  EventsQuery,
  LABYRINTH_GLOWSTONE_PER_STAGE,
} from '@/modules/events';
import { experts } from '@/modules/experts';
import { heroes as heroData } from '@/modules/heroes';
import { items } from '@/modules/items';
import { skins } from '@/modules/skins';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';
import { testQueryBaseContract } from '../helpers';

testQueryBaseContract('events', () => events());

const GEN_HERO_CHEST_IDS = Array.from(
  { length: 18 },
  (_, i) => `battle-commendation-custom-chest-gen-${i + 2}`,
);

describe('EventsQuery', () => {
  it('accepts an explicit source array', () => {
    const subset = events().get().slice(0, 1);
    expect(new EventsQuery(subset).count()).toBe(1);
  });

  it('uses default data when constructed without arguments', () => {
    expect(new EventsQuery().count()).toBeGreaterThan(0);
  });

  it('filters by category', () => {
    const solo = events().byCategory('solo');
    expect(solo.get().map((e) => e.id)).toEqual([
      'frostfire-mine',
      'icefire-warhymn-league',
      'tundra-trade-route',
      'king-of-icefield',
      'armament-competition',
      'brothers-in-arms',
      'fishing-tournament',
      'heros-mission',
      'officer-project',
      'the-labyrinth',
      'treasure-hunter',
      'tundra-trading-station-guide',
      'defeat-nearby-beasts',
      'flame-and-fang',
      'hero-rally',
      'lucky-wheel',
      'snowbusters',
      'stand-of-arms',
      'tundra-games',
      'wild-brawl',
      'hall-of-chief',
      'hall-of-heroes',
      'mia-fortune',
      'crystal-reactivation-2',
      'deadshot',
      'ginas-revenge',
      'journey-of-light',
      'return-to-tundra',
      'symphony-of-change',
      'shining-city-pack',
      'silver-shell-events',
      'tundra-adventure',
      'tundra-album-2',
      'state-merger',
      'state-transfer-event',
      'tundra-star',
    ]);
    expect(events().byCategory('alliance').count()).toBe(12);
    expect(
      events()
        .byCategory('holiday')
        .get()
        .map((e) => e.id)
        .sort(),
    ).toEqual([
      'dreamscape-memory',
      'frosty-fortune-skin-event',
      'romance-season',
      'vault-of-enigma',
      'vision-of-dawn',
    ]);
    expect(
      events()
        .byCategory('rookie')
        .get()
        .map((e) => e.id)
        .sort(),
    ).toEqual([
      'beast-whisperer',
      'city-development',
      'develop-new-tech',
      'develop-new-tech-2',
      'grow-your-heroes',
      'home-beyond',
      'plan-your-city',
      'power-up',
      'trial-event',
      'trusted-chief',
      'war-preparation',
      'working-overtime-2',
    ]);
  });
});

describe('Events data', () => {
  it('registers every file in data/events', () => {
    const files = readdirSync(join(__dirname, '../../data/events'))
      .map((f) => f.replace('.json', ''))
      .sort();
    expect(
      events()
        .get()
        .map((e) => e.id)
        .sort(),
    ).toEqual(files);
  });

  it('links each event to an icon in images/events', () => {
    events()
      .get()
      .forEach((e) => {
        expect(e.img).toBe(`/images/events/${e.id}.png`);
        expect(existsSync(join(__dirname, '../..', e.img))).toBe(true);
      });
  });

  it('points every eventBuffId at an existing event buff row', () => {
    events()
      .get()
      .filter((e) => e.eventBuffId !== undefined)
      .forEach((e) => expect(eventBuff().find(e.eventBuffId!)).toBeDefined());
  });

  it('transcribes stated details from the wiki', () => {
    const joe = events().find('crazy-joe')!;
    expect(joe.frequency).toContain('Tuesday and Thursday');
    const championship = events().find('alliance-championship')!;
    expect(championship.phases!.map((p) => p.name)).toEqual([
      'Sign-up',
      'Matchmaking',
      'Preparation',
      'Battle',
      'Completion',
    ]);
    expect(championship.tiers!.map((t) => t.name)).toEqual([
      'Iron',
      'Bronze',
      'Silver',
      'Gold',
      'Diamond',
      'Ultimate',
    ]);
    expect(events().find('foundry-battle')).toMatchObject({
      frequency: 'Every 2 weeks',
      duration: '60 minutes',
    });
  });

  it('lists 4 group rankings per Alliance Championship tier with speedup, chest, and badge rewards', () => {
    const championship = events().find('alliance-championship')!;
    championship.tiers!.forEach((tier) => {
      expect(tier.rankings!.map((r) => r.groupRanking)).toEqual(['1', '2-3', '4-5', '6']);
      tier.rankings!.forEach((r) =>
        expect(r.rewards.map((reward) => reward.name)).toEqual([
          '5m General Speedup',
          '1k Secured Resource Supply Chest',
          'Championship Badge',
        ]),
      );
    });
  });

  it('transcribes Alliance Championship tier rewards from the source table', () => {
    const [iron, , , , , ultimate] = events().find('alliance-championship')!.tiers!;
    expect(iron.rankings![0]).toEqual({
      groupRanking: '1',
      starChange: 4,
      rewards: [
        { name: '5m General Speedup', itemId: 'speedup-general-5m', amount: 14 },
        {
          name: '1k Secured Resource Supply Chest',
          itemId: 'ressources-supply-chest',
          amount: 185,
        },
        { name: 'Championship Badge', itemId: 'championship-badge', amount: 9500 },
      ],
    });
    expect(ultimate.rankings!.map((r) => r.starChange)).toEqual([2, 1, -1, -2]);
  });

  it('links every reward itemId to an existing item', () => {
    const itemIds = events()
      .get()
      .flatMap((e) => [
        ...(e.rewards ?? []),
        ...(e.allianceRankings ?? []).flatMap((r) => r.rewards),
        ...(e.allianceRankingUpdates ?? []).flatMap((u) => u.rankings).flatMap((r) => r.rewards),
        ...(e.pointLevels?.levels ?? []).flatMap((l) => l.rewards),
        ...(e.shop ?? []).map((o) => o.reward),
        ...(e.days ?? [])
          .flatMap((d) => [...(d.milestones ?? []), ...(d.allianceMilestones ?? [])])
          .flatMap((m) => m.rewards ?? []),
        ...(e.personalRankings ?? []).flatMap((t) => t.rankings).flatMap((r) => r.rewards),
        ...(e.damageRewards ?? []).flatMap((r) => r.rewards),
        ...(e.tiers ?? []).flatMap((t) => [
          ...(t.rewards ?? []),
          ...[...(t.milestones ?? []), ...(t.allianceMilestones ?? [])].flatMap(
            (m) => m.rewards ?? [],
          ),
          ...[...(t.personalRankings ?? []), ...(t.allianceRankings ?? [])].flatMap(
            (r) => r.rewards,
          ),
          ...(t.rankings ?? []).flatMap((r) => [
            ...r.rewards,
            ...(r.levels ?? []).flatMap((l) => l.rewards),
          ]),
        ]),
      ])
      .flatMap((reward) => [reward.itemId, ...(reward.itemIds ?? [])])
      .filter((id): id is string => id !== undefined);
    expect(itemIds.length).toBeGreaterThan(0);
    itemIds.forEach((id) => expect(items().find(id)).toBeDefined());
  });

  it('lists Bear Hunt score tiers in ascending order with their rewards', () => {
    const tiers = events().find('bear-hunt')!.tiers!;
    expect(tiers).toHaveLength(69);
    expect(tiers[0]).toEqual({
      name: 'Tier 1',
      scoreTotal: 10000,
      rewards: [
        { name: '100 Enhancement XP Component', itemId: 'enhancement-xp-component-100', amount: 2 },
        { name: 'Alliance Tokens', itemId: 'alliance-token', amount: 5000 },
        {
          name: 'Lv. 3 Custom Secured Resource Chest',
          itemId: 'lv-3-custom-resource-chest',
          amount: 50,
        },
      ],
    });
    expect(tiers[50].scoreTotal).toBe(72000000000);
    expect(tiers.slice(51).map((t) => t.scoreTotal)).toEqual([
      87000000000, 102000000000, 117000000000, 150000000000, 200000000000, 250000000000,
      300000000000, 350000000000, 400000000000, 500000000000, 600000000000, 700000000000,
      800000000000, 900000000000, 1200000000000, 1600000000000, 1800000000000, 2000000000000,
    ]);
    expect(tiers[68].name).toBe('Tier 69');
    for (const tier of tiers.slice(51)) expect(tier.rewards).toEqual(tiers[50].rewards);
    tiers
      .slice(1)
      .forEach((tier, i) => expect(tier.scoreTotal!).toBeGreaterThan(tiers[i].scoreTotal!));
  });

  describe('Alliance Mobilization, Elite tier', () => {
    const elite = () =>
      events()
        .find('alliance-mobilization')!
        .tiers!.find((t) => t.name === 'Elite')!;
    const pairs = (rewards: { itemId?: string; amount?: number }[]) =>
      rewards.map((r) => [r.itemId, r.amount]);

    it('has 25 milestones by alliance points, with a personal and an alliance reward each', () => {
      const personal = elite().milestones!;
      const alliance = elite().allianceMilestones!;
      expect(personal.map((m) => m.scoreTotal)).toEqual([
        600, 1200, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 12000, 14000, 16000,
        20000, 25000, 30000, 35000, 42000, 49000, 56000, 63000, 70000, 80000, 90000,
      ]);
      expect(alliance.map((m) => m.scoreTotal)).toEqual(personal.map((m) => m.scoreTotal));
      expect(personal.map((m) => m.name)).toEqual(alliance.map((m) => m.name));
      expect(personal.map((m) => m.name)).toEqual(
        Array.from({ length: 25 }, (_, i) => `Tier ${i + 1}`),
      );
      expect(personal.every((m) => m.rewards!.length === 2)).toBe(true);
      expect(alliance.every((m) => m.rewards!.length === 1)).toBe(true);
    });

    it('gives the rewards of the first, a middle, and the last milestone', () => {
      const personal = (n: number) => pairs(elite().milestones![n - 1].rewards!);
      const alliance = (n: number) => pairs(elite().allianceMilestones![n - 1].rewards!);
      expect([personal(1), alliance(1)]).toEqual([
        [
          ['gift-strength-in-unity', 1],
          ['wood-10k', 10],
        ],
        [['speedup-construction-1h', 1]],
      ]);
      expect([personal(14), alliance(14)]).toEqual([
        [
          ['speedup-general-1h', 9],
          ['speedup-troop-1h', 4],
        ],
        [['mythic-expedition-skill-manual', 1]],
      ]);
      expect([personal(25), alliance(25)]).toEqual([
        [
          ['speedup-general-1h', 11],
          ['mythic-general-hero-shard', 3],
        ],
        [['gold-key', 2]],
      ]);
    });

    it('has the personal and alliance rankings of ranks 1 to 5 and 6 to 10', () => {
      const ranks = (list: { groupRanking: string }[]) => list.map((r) => r.groupRanking);
      expect(ranks(elite().personalRankings!)).toEqual(['1', '2', '3', '4', '5', '6-10']);
      expect(ranks(elite().allianceRankings!)).toEqual(['1', '2', '3', '4', '5', '6-10']);
      expect(pairs(elite().personalRankings![0].rewards)).toEqual([
        ['mythic-general-hero-shard', 20],
        ['gems', 8000],
        ['speedup-construction-1h', 10],
        ['speedup-troop-1h', 10],
        ['speedup-research-1h', 10],
      ]);
      expect(pairs(elite().allianceRankings![5].rewards)).toEqual([
        ['gems', 500],
        ['speedup-construction-1h', 1],
        ['speedup-troop-1h', 1],
        ['speedup-research-1h', 1],
      ]);
    });

    it('gives the other tiers no rewards yet', () => {
      for (const tier of events().find('alliance-mobilization')!.tiers!) {
        if (tier.name !== 'Elite') expect(tier).toEqual({ name: tier.name });
      }
    });
  });

  it('lists the 27 Bear Hunt damage ranges, each starting where the one before it ends', () => {
    const ranges = events().find('bear-hunt')!.damageRewards!;
    expect(ranges).toHaveLength(27);
    expect(ranges[0].minDamage).toBe(1);
    ranges.slice(1).forEach((range, i) => expect(range.minDamage).toBe(ranges[i].maxDamage));
    expect(ranges.slice(0, -1).every((r) => r.maxDamage !== undefined)).toBe(true);
    expect(ranges[26].maxDamage).toBeUndefined();
    expect(ranges.every((r) => r.rewards.length === 8)).toBe(true);
  });

  it('gives the Bear Hunt damage ranges the rewards of the first, a middle, and the last range', () => {
    const ranges = events().find('bear-hunt')!.damageRewards!;
    const rewardsOf = (n: number) => ranges[n - 1].rewards.map((r) => [r.itemId, r.amount]);
    expect([ranges[0].maxDamage, rewardsOf(1)]).toEqual([
      2500,
      [
        ['essence-stones', 1],
        ['lucky-hero-gear-chest', 1],
        ['enhancement-xp-component-10', 2],
        ['alliance-token', 5500],
        ['meat', 495500],
        ['wood', 495500],
        ['coal', 99000],
        ['iron', 25000],
      ],
    ]);
    expect([ranges[12].minDamage, ranges[12].maxDamage, rewardsOf(13)[2]]).toEqual([
      8900000,
      20500000,
      ['enhancement-xp-component-100', 1],
    ]);
    expect([ranges[25].minDamage, ranges[25].maxDamage]).toEqual([76800000000, 153600000000]);
    expect(rewardsOf(27)).toEqual([
      ['essence-stones', 20],
      ['lucky-hero-gear-chest', 4],
      ['enhancement-xp-component-100', 6],
      ['alliance-token', 110000],
      ['meat', 45600000],
      ['wood', 45600000],
      ['coal', 9100000],
      ['iron', 2200000],
    ]);
  });

  it('lists Canyon Clash personal rewards by merit range and legion rank', () => {
    const tiers = events().find('canyon-clash')!.tiers!;
    expect(tiers.map((t) => t.scoreTotal)).toEqual([5000, 30000, 60000, 90000, 120000]);
    tiers.forEach((tier) =>
      expect(tier.rankings!.map((r) => r.groupRanking)).toEqual(['1', '2', '3']),
    );
    const [first, second] = tiers[4].rankings!;
    expect(first.rewards.map((r) => r.amount)).toEqual([18000, 3, 60, 5, 10, 20]);
    expect(second.rewards.map((r) => r.name)).not.toContain('100 Gems');
    const secondPlaceLowestRange = tiers[0].rankings![1].rewards;
    expect(secondPlaceLowestRange[secondPlaceLowestRange.length - 1]).toEqual({
      name: '100 Gems',
      itemId: 'gems',
      amount: 3,
    });
  });

  it('lists Canyon Clash alliance rewards for the top 3 placements', () => {
    const rankings = events().find('canyon-clash')!.allianceRankings!;
    expect(rankings.map((r) => r.groupRanking)).toEqual(['1', '2', '3']);
    expect(rankings[0].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Lost Coin', 3000],
      ['100 Gems', 6],
      ['Gold Key', 4],
      ['10K Meat', 80],
      ['10K Wood', 80],
    ]);
  });

  it('lists the 20 Crazy Joe waves with their targets and rules', () => {
    const waves = events().find('crazy-joe')!.waves!;
    expect(waves.map((w) => w.wave)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(waves.filter((w) => w.target === 'headquarters').map((w) => w.wave)).toEqual([10, 20]);
    expect(
      waves.filter((w) => w.rule === 'Elite wave targeting online Chiefs').map((w) => w.wave),
    ).toEqual([7, 14, 17]);
    expect(waves.filter((w) => w.target === 'city')).toHaveLength(18);
    expect(waves[0]).toEqual({ wave: 1, target: 'city', rule: 'Regular city-defense wave' });
  });

  it('lists the 31 Crazy Joe difficulties with the points required to unlock the first 21', () => {
    const tiers = events().find('crazy-joe')!.tiers!;
    expect(tiers).toHaveLength(31);
    expect(tiers[0]).toEqual({ name: 'Difficulty 1', scoreTotal: 0 });
    expect(tiers[1].scoreTotal).toBe(12726000);
    expect(tiers[20]).toEqual({ name: 'Difficulty 21', scoreTotal: 37851450 });
    tiers
      .slice(1, 21)
      .forEach((tier, i) => expect(tier.scoreTotal!).toBeGreaterThan(tiers[i].scoreTotal!));
    expect(tiers.slice(21).map((t) => t.name)).toEqual(
      Array.from({ length: 10 }, (_, i) => `Difficulty ${i + 22}`),
    );
    expect(tiers.slice(21).every((t) => t.scoreTotal === undefined)).toBe(true);
  });

  it('lists Crazy Joe alliance ranking rewards for ranks 1 to 10', () => {
    const rankings = events().find('crazy-joe')!.allianceRankings!;
    expect(rankings.map((r) => r.groupRanking)).toEqual(
      Array.from({ length: 10 }, (_, i) => String(i + 1)),
    );
    expect(rankings[0].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Polishing Solution', 5],
      ['Hardened Alloy', 450],
      ['Meat', 320000],
      ['Wood', 320000],
      ['Coal', 64000],
      ['Iron', 16000],
    ]);
    expect(rankings[9].rewards.map((r) => r.amount)).toEqual([1, 60, 50000, 50000, 10000, 2500]);
  });

  it('lists Foundry Battle personal rewards by merit range for the winning and defeated sides', () => {
    const tiers = events().find('foundry-battle')!.tiers!;
    expect(tiers.map((t) => t.scoreTotal)).toEqual([2000, 20000, 42000, 90000, 180000]);
    tiers.forEach((tier) =>
      expect(tier.rankings!.map((r) => r.groupRanking)).toEqual(['Winner', 'Defeat']),
    );
    const [winner, defeat] = tiers[4].rankings!;
    expect(winner.rewards.map((r) => r.amount)).toEqual([12000, 20, 10, 16, 3, 20, 60]);
    expect(winner.rewards[3]).toEqual({
      name: 'Lucky Hero Gear Chest',
      itemId: 'lucky-hero-gear-chest',
      amount: 16,
    });
    expect(defeat.rewards.map((r) => r.amount)).toEqual([6000, 10, 5, 14, 2, 10, 35]);
    expect(tiers[0].rankings![1].rewards.map((r) => r.name)).not.toContain('Shot Token');
  });

  it('lists Foundry Battle alliance rewards for the top 2 placements', () => {
    const rankings = events().find('foundry-battle')!.allianceRankings!;
    expect(rankings.map((r) => r.groupRanking)).toEqual(['1', '2']);
    expect(rankings[0].rewards.map((r) => r.amount)).toEqual([2000, 6, 2, 4, 80, 80, 16]);
    expect(rankings[0].rewards[2]).toMatchObject({
      name: 'Advanced Teleporter',
      itemId: 'advanced-teleporter',
    });
    expect(rankings[1].rewards.map((r) => r.amount)).toEqual([1500, 3, 1, 2, 40, 40, 8]);
  });

  it('lists Frostdragon Tyrant personal points milestones as tiers', () => {
    const tiers = events().find('frostdragon-tyrant')!.tiers!;
    expect(tiers.map((t) => t.scoreTotal)).toEqual([
      150000, 350000, 500000, 700000, 900000, 3800000, 6700000,
    ]);
    expect(tiers[0].rewards).toEqual([
      { name: '1h Troop Healing Speedup', itemId: 'speedup-healing-1h', amount: 30 },
      { name: '10K Meat', itemId: 'meat', amount: 500 },
    ]);
  });

  it('lists Frostdragon Tyrant personal rankings by occupation time and by points', () => {
    const [occupation, points] = events().find('frostdragon-tyrant')!.personalRankings!;
    expect(occupation.basedOn).toBe('Capital occupation time');
    expect(occupation.rankings.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3',
      '4-10',
      '11-20',
      '21-50',
      '51-100',
    ]);
    expect(occupation.rankings[0].rewards.map((r) => r.name)).toContain('Triumph of Tyrant');
    expect(occupation.rankings[0].rewards[0]).toMatchObject({ itemId: 'triumph-of-tyrant' });
    expect(occupation.rankings[3].rewards[0]).toMatchObject({ itemId: 'trail-of-heroes' });
    expect(occupation.rankings[0].rewards[5]).toEqual({
      name: 'Custom Mythic Hero Gear Chest',
      itemId: 'custom-mythic-hero-gear-chest',
      amount: 5,
    });
    expect(points.basedOn).toBe('Personal points');
    expect(points.rankings).toHaveLength(20);
    expect(points.rankings[0].rewards.map((r) => r.amount)).toEqual([30000, 300, 400]);
    expect(points.rankings[19].rewards.map((r) => r.amount)).toEqual([2000, 30, 50]);
  });

  it('lists the Frostdragon Tyrant Old Guard rewards', () => {
    const oldGuard = events()
      .find('frostdragon-tyrant')!
      .rewards!.filter((r) => r.note === 'Alliance-wide reward for defeating the Old Guard.');
    expect(oldGuard.map((r) => [r.name, r.amount])).toEqual([
      ['1K Gems', 1],
      ['Fire Crystal', 10],
      ['1h Construction Speedup', 5],
      ['1h Troop Training Speedup', 5],
      ['1h Research Speedup', 5],
      ['Resource Chest', 500],
    ]);
  });

  it('links every reward decorationId to an existing decoration', () => {
    const decorationIds = events()
      .get()
      .flatMap((e) => [
        ...(e.rewards ?? []),
        ...(e.personalRankings ?? []).flatMap((t) => t.rankings).flatMap((r) => r.rewards),
        ...(e.allianceRankings ?? []).flatMap((r) => r.rewards),
        ...(e.tiers ?? []).flatMap((t) => (t.rankings ?? []).flatMap((r) => r.rewards)),
        ...(e.shop ?? []).map((o) => o.reward),
        ...(e.tiers ?? []).flatMap((t) => t.rewards ?? []),
      ])
      .map((reward) => reward.decorationId)
      .filter((id): id is string => id !== undefined);
    expect([...new Set(decorationIds)].sort()).toEqual([
      'cannon',
      'conquering-sword',
      'dragon-pagoda',
      'dream-nest',
      'giant-horn',
      'harbor-of-hope',
      'hero-s-sanctun',
      'icefire-way',
      'luminari-citadel',
      'serpent-sanctuary',
      'skating-rink',
      'ski-resort',
      'snowbuster-arena',
      'tundra-truck',
      'war-chariot',
    ]);
    decorationIds.forEach((id) => expect(decoration().find(id)).toBeDefined());
  });

  it('lists Tundra Arms League legion ranking rewards for 8 rank groups', () => {
    const [legion] = events().find('tundra-arms-league')!.personalRankings!;
    expect(legion.basedOn).toBe('Legion ranking');
    expect(legion.rankings.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5-8',
      '9-16',
      '17-32',
      '33+',
    ]);
    expect(legion.rankings[0].rewards.map((r) => r.amount)).toEqual([
      1, 1, 5, 3600, 50000, 3, 150, 60,
    ]);
    expect(legion.rankings[0].rewards[1]).toMatchObject({ decorationId: 'war-chariot' });
    expect(legion.rankings[7].rewards.map((r) => r.amount)).toEqual([100, 15000, 36, 20]);
  });

  it('lists Tundra Arms League alliance ranking rewards', () => {
    const rankings = events().find('tundra-arms-league')!.allianceRankings!;
    expect(rankings).toHaveLength(8);
    expect(rankings[0].rewards.map((r) => r.amount)).toEqual([36000, 6000, 6, 20]);
    expect(rankings[7].rewards.map((r) => r.amount)).toEqual([1500, 2000, 1, 2]);
  });

  it('lists Tundra Arms League combatant rewards by arsenal points and phase', () => {
    const event = events().find('tundra-arms-league')!;
    expect(event.tiers!.map((t) => t.scoreTotal)).toEqual([2000, 20000, 42000, 90000, 180000]);
    const last = event.tiers![4].rankings!;
    expect(last.map((r) => r.groupRanking)).toEqual([
      'Elimination: Winner',
      'Elimination: Defeat',
      'Championship: Winner',
      'Championship: Defeat',
    ]);
    expect(last[2].rewards.map((r) => r.amount)).toEqual([100, 10000, 10, 20, 20]);
    expect(last[2].rewards[2]).toEqual({
      name: 'March Accelerator II',
      itemId: 'march-accelerator-ii',
      amount: 10,
    });
    expect(last[2].rewards[4]).toEqual({
      name: 'Lv.2 Custom Resource Chest',
      itemId: 'lv-2-custom-resource-chest',
      amount: 20,
    });
    const [, result] = event.personalRankings!;
    expect(result.rankings[2].rewards.map((r) => r.amount)).toEqual([3000, 8, 2, 5, 30]);
  });

  it('links Tundra Arms League march skin rewards to existing skins', () => {
    const [legion] = events().find('tundra-arms-league')!.personalRankings!;
    const skinIds = legion.rankings
      .flatMap((r) => r.rewards.map((reward) => reward.skinId))
      .filter(Boolean);
    expect(skinIds).toEqual([
      'hornwrath-herald',
      'fireclaw-hunter',
      'fireclaw-hunter',
      'fireclaw-hunter',
    ]);
    skinIds.forEach((id) => expect(skins().find(id!)).toBeDefined());
  });

  it('transcribes batch 2 alliance events from the wiki text', () => {
    const showdown = events().find('alliance-showdown')!;
    expect(showdown.days!.map((d) => d.victoryPoints)).toEqual([1, 2, 2, 2, 2, 4]);
    expect(showdown.rewards!.map((r) => r.decorationId)).toEqual(['giant-horn', 'tundra-truck']);
    const mobilization = events().find('alliance-mobilization')!;
    expect(mobilization.tiers!.map((t) => t.name)).toEqual([
      'Rookie',
      'Junior',
      'Senior',
      'Elite',
      'Legendary',
    ]);
    expect(events().find('sunfire-castle')!.eventBuffId).toBe('castle-battle');
    expect(events().find('king-of-icefield')!.phases).toHaveLength(7);
    expect(
      events()
        .find('svs-state-of-power')!
        .phases!.map((p) => p.name),
    ).toEqual(['Matchmaking', 'Preparation', 'Battle', 'Field Triage']);
  });

  it('lists the 58 Alliance Mobilization missions with their base points', () => {
    const missions = events().find('alliance-mobilization')!.missions!;
    expect(missions).toHaveLength(58);
    expect([...new Set(missions.map((m) => m.group))]).toEqual([
      'Gather resources',
      'Train troops',
      'Use speedups',
      'Killing beasts',
      'Use gems',
      'Essence stones',
      'Chief Gear',
      'Chief gear charms',
      'Mythic shards (not general)',
      'Fire Crystal Points',
      'Fire Crystal To upgrade build',
      'Top Up Points',
      'Pet Items',
      'Expert Items',
    ]);
    expect(missions[0]).toEqual({ group: 'Gather resources', name: 'Gather 10M', points: 30 });
    expect(missions.find((m) => m.name === 'Train 120K power')!.points).toBe(430);
    expect(missions.find((m) => m.name === 'Use 50K gems')!.points).toBe(670);
    expect(missions.find((m) => m.name === 'Defeat 5 polar terrors')!.points).toBe(80);
    expect(
      missions.find((m) => m.name === '900m construction / research / training / learning')!.points,
    ).toBe(110);
    expect(missions.find((m) => m.name === 'Get 2500 Fire Crystal Points')!.points).toBe(720);
    expect(missions.find((m) => m.name === 'Obtain 50000 top up points')!.points).toBe(1050);
    expect(missions.find((m) => m.name === 'Use 10 Advanced Wild Marks')!.points).toBe(610);
    expect(missions.find((m) => m.name === 'Use any 5 expert sigils')!.points).toBe(100);
    expect(missions.some((m) => /gems >|pack/i.test(m.name))).toBe(false);
  });

  it('gives every Alliance Showdown day the top-up points action', () => {
    const days = events().find('alliance-showdown')!.days!;
    const action = 'Obtain 500 top-up points through payments (top-up, pack purchase, etc.)';
    for (const day of days) {
      expect(day.scoring.filter((a) => a.action === action)).toEqual([{ action, points: 3000 }]);
    }
  });

  it('lists Alliance Showdown scoring and personal milestones for each day', () => {
    const days = events().find('alliance-showdown')!.days!;
    expect(days.map((d) => d.day)).toEqual(['1', '2', '3', '4', '5', '6-7']);
    expect(days.map((d) => d.scoring.length)).toEqual([17, 16, 12, 20, 12, 22]);
    expect(days[0].scoring[0]).toEqual({ action: 'Escort 1 truck of any grade', points: 10000 });
    expect(days[3].scoring.find((a) => a.action.includes('Mithril'))!.points).toBe(67500);
    expect(
      days[3].scoring.filter((a) => a.action.startsWith('Train')).map((a) => a.points),
    ).toEqual([1, 1, 2, 3, 4, 7, 10, 14, 18, 24, 30, 36]);
    expect(days[0].milestones!.map((m) => m.scoreTotal)).toEqual([
      100, 25000, 50000, 87500, 125000,
    ]);
    expect(days[5].milestones!.map((m) => m.scoreTotal)).toEqual([
      100, 37500, 75000, 125000, 187500,
    ]);
    const lastRewards = days.map((d) => d.milestones![4].rewards![0].name);
    expect(lastRewards).toEqual([
      'Fire Crystal',
      'Mythic General Hero Shard',
      'Charm Design',
      'Charm Guide',
      'Design Plans',
      'Essence Stones',
    ]);
  });

  it('lists Alliance Showdown star and ranking rewards by star rating', () => {
    const showdown = events().find('alliance-showdown')!;
    expect(showdown.tiers!.map((t) => t.name)).toEqual([
      'Star rating 1-2',
      'Star rating 3-5',
      'Star rating 6-9',
      'Star rating 10+',
    ]);
    const top = showdown.tiers![3].rankings!;
    expect(top).toHaveLength(14);
    expect(top[0].rewards.map((r) => r.amount)).toEqual([3, 80000, 2500, 25, 10, 125]);
    expect(top[2].groupRanking).toBe('Winning alliance, individual rank 1');
    expect(top[2].rewards.map((r) => r.amount)).toEqual([5, 500000, 30000, 70, 40, 40]);
    expect(showdown.tiers![0].rankings![13].rewards.map((r) => r.amount)).toEqual([1500, 5, 1]);
    expect(showdown.allianceRankings!.map((r) => r.groupRanking)).toEqual([
      'Daily: Winning alliance',
      'Daily: Losing or drawing alliance',
    ]);
  });

  it('lists Mercenary Prestige personal rewards by difficulty tier and level', () => {
    const tiers = events().find('mercenary-prestige')!.tiers!;
    expect(tiers.map((t) => t.name)).toEqual([
      "Champion's Initiation",
      'Epic Initiation',
      "Legend's Initiation",
      'Fearless Initiation',
    ]);
    tiers.forEach((t) =>
      expect(t.rankings!.map((r) => r.groupRanking)).toEqual([
        'Easy',
        'Normal',
        'Hard',
        'Nightmare',
        'Insane',
      ]),
    );
    const easy = tiers[0].rankings![0].rewards;
    expect(easy.map((r) => r.amount)).toEqual([5, 20, 18, 50, 500]);
    expect(easy[2]).toEqual({
      name: '1h General Speedup',
      itemId: 'speedup-general-1h',
      amount: 18,
    });
    const insane = tiers[3].rankings![4].rewards;
    expect(insane.map((r) => r.itemId)).toContain('chief-gear-variety-chest');
    expect(insane[insane.length - 1]).toMatchObject({
      name: 'Lv.2 Custom Resource Chest',
      note: 'The wiki page does not state this amount.',
    });
    expect(insane[insane.length - 1].amount).toBeUndefined();
  });

  it('lists the 5 Mercenary Prestige Captain rewards', () => {
    const captains = events().find('mercenary-prestige')!.allianceRankings!;
    expect(captains.map((c) => c.groupRanking)).toEqual([
      'Lv.1 Dr. Toxin Theodore',
      'Lv.2 Zenobia Queen of Violence',
      'Lv.3 Helios Cannon',
      'Lv.4 Callisto Mark II',
      'Lv.5 Behemoth',
    ]);
    expect(captains[4].rewards.map((r) => r.amount)).toEqual([2, 10, 3, 3, 30]);
  });

  it('lists 50 Mercenary Prestige enemy levels for each Champion and Epic difficulty', () => {
    const tiers = events().find('mercenary-prestige')!.tiers!;
    const [champion, epic] = tiers;
    ['Easy', 'Normal', 'Hard', 'Nightmare', 'Insane'].forEach((difficulty) => {
      [champion, epic].forEach((tier) => {
        const ranking = tier.rankings!.find((r) => r.groupRanking === difficulty)!;
        expect(ranking.levels!.map((l) => l.level)).toEqual(
          Array.from({ length: 50 }, (_, i) => i + 1),
        );
      });
    });
    expect(tiers[2].rankings!.every((r) => r.levels === undefined)).toBe(true);
    expect(tiers[3].rankings!.every((r) => r.levels === undefined)).toBe(true);
  });

  it('transcribes Mercenary Prestige enemy level details from the source tables', () => {
    const [champion, epic] = events().find('mercenary-prestige')!.tiers!;
    const easy = champion.rankings![0].levels!;
    expect(easy[0]).toMatchObject({
      level: 1,
      tier: 1,
      power: 900,
      bonus: 0,
      troops: { infantry: 100, lancer: 100, marksman: 100 },
      totalTroops: 300,
    });
    expect(easy.map((l) => l.tier).filter((t, i, a) => a.indexOf(t) === i)).toEqual([
      1, 2, 3, 4, 5, 6,
    ]);
    expect(easy[9].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Epic General Hero Shard', 1],
      ['Gems', 100],
      ['1h General Speedup', 1],
      ['Lv.1 Custom Resource Chest', 24],
      ['1K Hero XP', 5],
    ]);
    expect(easy[0].rewards.map((r) => r.amount)).toEqual([1, 60000, 60000, 12000, 3000]);
    const nightmare = champion.rankings![3].levels!;
    expect(nightmare[49].troops).toEqual({ infantry: 90000, lancer: 9000, marksman: 9000 });
    expect(nightmare[49].note).toContain('typo');
    const epicNightmare = epic.rankings![3].levels!;
    expect(epicNightmare[12].troops.infantry).toBe(52400);
    expect(epicNightmare[12].note).toContain('typo');
    const insane = epic.rankings![4].levels!;
    expect(insane[49].totalTroops).toBe(insane[49].troops.infantry * 3);
    expect(insane[49].rewards[0]).toMatchObject({ name: 'Mythic General Hero Shard', amount: 1 });
  });

  it('keeps every Mercenary Prestige level total equal to the sum of its troop counts', () => {
    const levels = events()
      .find('mercenary-prestige')!
      .tiers!.flatMap((t) => t.rankings!)
      .flatMap((r) => r.levels ?? []);
    expect(levels).toHaveLength(500);
    levels.forEach((l) =>
      expect(l.totalTroops).toBe(l.troops.infantry + l.troops.lancer + l.troops.marksman),
    );
  });

  it('lists Sunfire Castle personal ranking rewards for 22 rank groups', () => {
    const [ranking] = events().find('sunfire-castle')!.personalRankings!;
    expect(ranking.basedOn).toBe('Personal ranking');
    expect(ranking.rankings).toHaveLength(22);
    expect(ranking.rankings[0].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Gems', 17300],
      ['Charm Design', 180],
      ['Charm Guide', 240],
    ]);
    expect(ranking.rankings[21].groupRanking).toBe('501-550');
    expect(ranking.rankings[21].rewards.map((r) => r.amount)).toEqual([800, 6, 12]);
  });

  it('lists Sunfire Castle points milestones as tiers', () => {
    const tiers = events().find('sunfire-castle')!.tiers!;
    expect(tiers.map((t) => t.scoreTotal)).toEqual([
      70000, 170000, 250000, 350000, 450000, 1930000, 3410000,
    ]);
    expect(tiers[3].rewards!.map((r) => [r.itemId, r.amount])).toEqual([
      ['speedup-healing-5m', 100],
      ['iron', 140],
    ]);
    expect(tiers[6].rewards!.map((r) => r.amount)).toEqual([3, 23]);
  });

  it('lists SVS scoring and milestones for each preparation day and the battle phase', () => {
    const days = events().find('svs-state-of-power')!.days!;
    expect(days.map((d) => d.day)).toEqual(['1', '2', '3', '4', '5', 'Battle']);
    expect(days.map((d) => d.scoring.length)).toEqual([10, 17, 18, 18, 17, 23]);
    expect(days[3].scoring.find((a) => a.action === 'Use 1 Mithril')!.points).toBe(144000);
    expect(days.map((d) => d.milestones!.map((m) => m.scoreTotal))).toEqual([
      [30000, 100000, 200000],
      [40000, 120000, 270000],
      [80000, 150000, 300000],
      [80000, 150000, 300000],
      [40000, 130000, 250000],
      [48000, 120000, 250000],
    ]);
    expect(days[0].milestones![2].rewards![0]).toMatchObject({ name: 'Sunfire Token', amount: 10 });
    expect(days[5].milestones![2].rewards!.map((r) => r.amount)).toEqual([20, 13, 30, 2]);
    expect(days.map((d) => d.allianceMilestones![0].scoreTotal)).toEqual([
      145000, 145000, 369000, 498000, 145000, 17400000,
    ]);
    expect(days[2].allianceMilestones![1].rewards![1]).toMatchObject({
      itemId: 'march-accelerator-i',
    });
  });

  it('lists SVS ranking reward tables', () => {
    const tiers = events().find('svs-state-of-power')!.tiers!;
    expect(tiers.map((t) => t.rankings!.length)).toEqual([10, 10, 10, 7, 7, 7, 5]);
    expect(tiers[0].rankings![0].rewards[3]).toEqual({
      name: 'Lv.2 Custom Resource Chest',
      itemId: 'lv-2-custom-resource-chest',
      amount: 150,
    });
    const [, total, battle, , , battleAlliance] = tiers;
    expect(total.rankings![0].rewards.map((r) => r.amount)).toEqual([5, 400, 100000, 40, 40]);
    expect(total.rankings![0].rewards[1]).toMatchObject({
      name: 'Hero of the Season Shard',
      itemId: 'mythic-general-hero-shard',
    });
    expect(battle.rankings![0].rewards.map((r) => r.amount)).toEqual([1, 100, 25000, 250, 1]);
    expect(battle.rankings![0].rewards[4]).toEqual({
      name: '7-day City Skin',
      skinId: 'svs-battle-city-skin',
      amount: 1,
    });
    expect(battle.rankings![0].rewards.slice(0, 2)).toEqual([
      { name: 'Lv.1 Conquering Sword', decorationId: 'conquering-sword', amount: 1 },
      {
        name: 'Battle Commendation Custom Chest - Gen Hero',
        itemIds: GEN_HERO_CHEST_IDS,
        amount: 100,
      },
    ]);
    expect(battleAlliance.rankings![0].rewards.map((r) => r.amount)).toEqual([150, 2000, 5, 36]);
    expect(battleAlliance.rankings![6].rewards[1]).toEqual({
      name: 'Platinum Key',
      itemId: 'platinum-key',
      amount: 1,
    });
    expect(tiers[4].rankings![0].rewards[3]).toEqual({
      name: 'Lv.2 Custom Resource Chest',
      itemId: 'lv-2-custom-resource-chest',
      amount: 200,
    });
  });

  it('lists SVS winner, runner-up, and matchmaking bye rewards', () => {
    const winners = events().find('svs-state-of-power')!.tiers![6].rankings!;
    expect(winners.map((r) => r.groupRanking)).toEqual([
      'Preparation phase: Winner',
      'Preparation phase: Runner-up',
      'Preparation phase: Matchmaking Bye',
      'Battle phase: Winner',
      'Battle phase: Runner-up',
    ]);
    expect(winners[0].rewards.map((r) => r.amount)).toEqual([30, 1500, 2, 2, 150]);
    expect(winners[2].rewards.map((r) => r.amount)).toEqual([5, 2000, 10, 100, 10]);
    expect(winners[3].rewards[3]).toMatchObject({ itemId: 'march-accelerator-i' });
    expect(winners[4].rewards.map((r) => r.amount)).toEqual([15, 500, 1, 1, 75]);
  });

  it('keeps the first Crazy Joe alliance reward list and adds the updated list', () => {
    const joe = events().find('crazy-joe')!;
    expect(joe.allianceRankings![0].rewards.map((r) => r.amount)).toEqual([
      5, 450, 320000, 320000, 64000, 16000,
    ]);
    const [update] = joe.allianceRankingUpdates!;
    expect(update.name).toBe('After the server update');
    expect(update.rankings.map((r) => r.groupRanking)).toEqual(
      Array.from({ length: 10 }, (_, i) => String(i + 1)),
    );
    expect(update.rankings[0].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Design Plans', 3],
      ['Polishing Solution', 6],
      ['Hardened Alloy', 600],
      ['Lv.2 Custom Resource Chest', 40],
    ]);
    expect(update.rankings[3].rewards.map((r) => r.amount)).toEqual([4, 395, 25]);
    expect(update.rankings[9].rewards.map((r) => r.amount)).toEqual([1, 80, 8]);
  });

  it('lists Crazy Joe personal ranking rewards for 21 rank groups', () => {
    const [ranking] = events().find('crazy-joe')!.personalRankings!;
    expect(ranking.basedOn).toBe('Personal ranking');
    expect(ranking.rankings.map((r) => r.groupRanking)).toEqual([
      ...Array.from({ length: 10 }, (_, i) => String(i + 1)),
      '11-15',
      '16-20',
      '21-25',
      '26-50',
      '51-100',
      '101-150',
      '151-200',
      '201-300',
      '301-400',
      '401-500',
      '501-1000',
    ]);
    expect(ranking.rankings[0].rewards.map((r) => r.amount)).toEqual([13, 265, 26500, 400]);
    expect(ranking.rankings[15].rewards.map((r) => r.amount)).toEqual([1, 80, 8000, 115]);
    expect(ranking.rankings[16].rewards.map((r) => r.name)).not.toContain('Design Plans');
    expect(ranking.rankings[20].rewards.map((r) => [r.name, r.amount])).toEqual([
      ['Polishing Solution', 7],
      ['Hardened Alloy', 700],
      ['Lv.2 Custom Resource Chest', 15],
    ]);
  });

  it('lists 30 Crazy Joe defense point levels with personal and alliance points', () => {
    const { levels, personalIcon, allianceIcon } = events().find('crazy-joe')!.pointLevels!;
    expect(levels.map((l) => l.level)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
    expect(levels[0]).toEqual({
      level: 1,
      personalPoints: 3000,
      alliancePoints: 300000,
      rewards: [{ name: 'Alliance Token', itemId: 'alliance-token', amount: 2000 }],
    });
    expect(levels[19].rewards[0]).toMatchObject({ itemId: 'chief-gear-materials-chest' });
    expect(levels[29]).toMatchObject({ personalPoints: 5000000, alliancePoints: 84000000 });
    levels.slice(1).forEach((l, i) => {
      expect(l.personalPoints).toBeGreaterThan(levels[i].personalPoints);
      expect(l.alliancePoints).toBeGreaterThan(levels[i].alliancePoints);
    });
    [personalIcon, allianceIcon].forEach((icon) =>
      expect(existsSync(join(__dirname, '../..', icon))).toBe(true),
    );
  });

  it('transcribes the text-only events from the wiki', () => {
    const armament = events().find('armament-competition')!;
    expect(armament.personalRankings![0].rankings).toHaveLength(8);
    expect(armament.personalRankings![0].rankings[0].rewards.map((r) => r.itemId)).toEqual([
      'mythic-general-decoration-component',
      'gems',
      'speedup-research-1h',
      'speedup-construction-1h',
      'speedup-troop-1h',
      'gold-key',
    ]);
    expect(armament.personalRankings![0].rankings[7].rewards[1]).toMatchObject({ amount: 25 });
    const [gear, charm] = armament.days!;
    expect(gear.scoring[0]).toEqual({
      action: 'Use 1 Fire Crystal',
      points: 100,
      itemId: 'fire-crystal',
    });
    expect(charm.scoring.map((a) => a.points)).toContain(125);
    [gear, charm].forEach((version) => {
      expect(version.milestones!.map((m) => m.name)).toEqual([
        'Level 1',
        'Level 2',
        'Level 3',
        'Level 4',
      ]);
      version.milestones!.forEach((m) => expect(m.scoreTotal).toBeUndefined());
    });
    expect(gear.milestones![3].rewards![0].itemId).toBe('fire-crystal');
    expect(charm.milestones![3].rewards![0].itemId).toBe('design-plans');
    const officer = events().find('officer-project')!;
    const [troops, heroes] = officer.days!;
    expect([troops.name, heroes.name]).toEqual(['Troops', 'Heroes']);
    expect(troops.scoring).toContainEqual({ action: 'Train 1 Lv. 11 Troop', points: 37 });
    expect(heroes.scoring.map((s) => s.points)).toEqual([70, 350, 1220, 3040, 6000, 12000, 216000]);
    expect(troops.milestones![3].rewards![0].itemId).toBe('essence-stones');
    expect(troops.milestones!.map((m) => m.rewards!.map((r) => [r.itemId, r.amount]))).toEqual([
      [
        ['meat', 35],
        ['wood', 35],
        ['coal', 7],
        ['iron', 2],
      ],
      [
        ['hero-xp', 16],
        ['speedup-construction-5m', 45],
        ['speedup-research-5m', 45],
        ['speedup-troop-5m', 45],
      ],
      [
        ['gems', 5000],
        ['lv-1-custom-resource-chest', 1],
        ['meat', 280],
        ['wood', 70],
      ],
      [
        ['essence-stones', 8],
        ['shot-token', 1],
        ['mythic-exploration-skill-manual', 5],
        ['mythic-expedition-skill-manual', 5],
      ],
    ]);
    expect(heroes.milestones![3].rewards![0].itemId).toBe('charm-design');
    expect(troops.milestones!.map((m) => m.scoreTotal)).toEqual([13000, 76000, 150000, 310000]);
    heroes.milestones!.forEach((m) => expect(m.scoreTotal).toBeUndefined());
    expect(officer.personalRankings![0].rankings[0].rewards[0]).toMatchObject({
      itemId: 'mythic-general-decoration-component',
      amount: 10,
    });
    const fishing = events().find('fishing-tournament')!;
    expect(fishing.tiers!.map((t) => t.scoreTotal)).toEqual([250, 500, 1000, 1500, 2000]);
    expect(fishing.tiers![4].rewards![0]).toMatchObject({ itemId: 'lucky-hero-gear-chest' });
    expect(fishing.tiers![0].rewards!.map((r) => r.itemId)).toEqual([
      'enhancement-xp-component-100',
      'hero-xp',
      'speedup-general-5m',
    ]);
    expect(fishing.personalRankings![0].rankings.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3',
      '4-6',
      '7-10',
      '11-15',
      '16-50',
      '51-100',
      '101-500',
    ]);
    fishing.personalRankings![0].rankings.forEach((r) =>
      r.rewards.forEach((reward) => expect(reward.amount).toBeUndefined()),
    );
    const mine = events().find('frostfire-mine')!;
    expect(mine.tiers!.map((t) => t.scoreTotal)).toEqual([
      10000, 25000, 40000, 75000, 100000, 150000,
    ]);
    expect(mine.tiers![3].rewards![0]).toMatchObject({ itemId: 'charm-guide', amount: 10 });
    const mineRankings = mine.personalRankings![0].rankings;
    expect(mineRankings.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3',
      '4-5',
      '6-10',
      '11-20',
      '21-50',
      '51-100',
      '101-200',
      '201-500',
    ]);
    expect(mineRankings[0].rewards.map((r) => r.amount)).toEqual([1, 120, 72, 5, 4000, 150]);
    expect(mineRankings[9].rewards.map((r) => r.itemId)).toEqual([
      'charm-design',
      'charm-guide',
      'shot-token',
      'gems',
      'lv-2-custom-resource-chest',
    ]);
    const league = events().find('icefire-warhymn-league')!;
    expect(league.personalRankings![1].rankings.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3-4',
      '5-8',
      '9-16',
    ]);
    expect(league.personalRankings![1].rankings[0].rewards.map((r) => r.amount)).toEqual([
      25, 3, 5, 5,
    ]);
    expect(league.personalRankings![1].rankings[4].rewards.map((r) => r.itemId)).toEqual([
      'fire-crystal',
      'enhancement-xp-component-100',
      'treasure-box',
    ]);
    const season = league.personalRankings![0].rankings;
    expect(season.map((r) => r.groupRanking)).toEqual([
      '1',
      '2',
      '3-4',
      '5-8',
      '9-16',
      '17-32',
      '33-64',
    ]);
    expect(season[0].rewards.map((r) => r.amount)).toEqual([5, 1, 50000, 12000, 40]);
    expect(season[0].rewards[1]).toMatchObject({ skinId: 'frostflame-knight' });
    expect(season[3].rewards.map((r) => r.skinId)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
    ]);
    expect(season.every((r) => r.rewards[0].decorationId === 'icefire-way')).toBe(true);
    expect(skins().find('frostflame-knight')!.skinType).toBe('City Skin');
    expect(league.shop!.map((o) => [o.cost, o.limit])).toEqual([
      [8000, 1],
      [2500, 2],
      [500, 5],
      [100, 20],
      [160, 5],
      [160, 5],
      [100, 5],
      [100, 5],
      [100, 5],
      [100, 5],
      [100, 5],
      [160, 5],
      [120, 5],
      [50, 15],
      [80, 30],
      [10, 30],
    ]);
    expect(league.shop!.map((o) => o.reward.itemId)).toEqual([
      undefined,
      'custom-mythic-hero-gear-chest',
      'mithril',
      'mythic-general-hero-shard',
      'lucky-hero-gear-chest',
      'essence-stones',
      'charm-design',
      'charm-guide',
      'design-plans',
      'polishing-solution',
      'hardened-alloy',
      'pet-advancement-materials-custom-chest',
      'advanced-wild-mark',
      'fire-crystal',
      'speedup-general-1h',
      'lv-3-custom-resource-chest',
    ]);
    expect(league.shop![0].reward).toMatchObject({ decorationId: 'icefire-way' });
    expect(league.missionPointsLabel).toBe('Warhymn Testaments');
    expect(league.missions!.map((m) => m.points)).toEqual([20, 10, 10, 10, 10]);
    league.missions!.forEach((m) => expect(m.levels).toBe(7));
    league.missions!.forEach((m) =>
      expect(m.levelRequirements!.map((l) => l.level)).toEqual([1, 2, 3, 4, 5, 6, 7]),
    );
    expect(league.missions![0].levelRequirements!.map((l) => l.requirement)).toEqual([
      'Log in for 1 day',
      'Log in for 2 days',
      'Log in for 3 days',
      'Log in for 4 days',
      'Log in for 5 days',
      'Log in for 6 days',
      'Log in for 7 days',
    ]);
    expect(league.missions![2].levelRequirements!.map((l) => l.requirement)).toEqual([
      'Gather 10,000,000 resources',
      'Gather 20,000,000 resources',
      'Gather 30,000,000 resources',
      'Gather 40,000,000 resources',
      'Gather 50,000,000 resources',
      'Gather 60,000,000 resources',
      'Gather 70,000,000 resources',
    ]);
    expect(league.missions![4].levelRequirements![6].requirement).toBe('Use 7,000m of any Speedup');
    expect(league.missions![3].levelRequirements![6].requirement).toBe(
      'Call rally and hunt down 35 Polar Terrors',
    );
    league.missions!.forEach((m) =>
      m.levelRequirements!.forEach((l) => expect(l.requirement).toBeDefined()),
    );
    expect(league.missions!.slice(1).map((m) => m.levelRequirements![0].requirement)).toEqual([
      'Make 20 Alliance Contributions',
      'Gather 10,000,000 resources',
      'Call rally and hunt down 5 Polar Terrors',
      'Use 1,000m of any Speedup',
    ]);
    expect(league.missions![0].rewards!.map((r) => r.itemId)).toEqual(['gems', 'meat', 'wood']);
    expect(league.missions![3].rewards![0]).toMatchObject({ itemId: 'lucky-hero-gear-chest' });
    expect(league.missions![4].rewards!.map((r) => r.itemId)).toEqual([
      'fire-crystal',
      'enhancement-xp-component-100',
      'lv-3-custom-resource-chest',
    ]);
    expect(league.phases!.map((p) => p.name)).toEqual([
      'Preview',
      'Sign-Up',
      'Qualifier',
      'Elimination',
      'Pinnacle',
    ]);
    const koi = events().find('king-of-icefield')!;
    expect(koi.days!.map((d) => d.name)).toEqual([
      'City Construction',
      'Hero Development',
      'Basic Skills Up',
      'Combat Training',
      'Basic Skills Up',
      'Combat Training',
      'Hero Development',
    ]);
    expect(koi.days![1].scoring).toContainEqual({
      action: 'Use 1 Mithril',
      points: 40000,
      itemId: 'mithril',
    });
    expect(
      koi.days![3].scoring.filter((s) => s.action.startsWith('Train')).map((s) => s.points),
    ).toEqual([1, 2, 3, 5, 7, 11, 16, 23, 30, 39, 49]);
    expect(koi.days![6].scoring).toContainEqual({
      action: 'Raise Chief Gear max score by 1',
      points: 36,
    });
    expect(koi.personalRankings!.map((t) => t.rankings.length)).toEqual([3, 4, 4, 4]);
    expect(koi.personalRankings![1].rankings[0].rewards[0]).toMatchObject({
      itemId: 'mythic-general-hero-shard',
      amount: 300,
    });
    expect(koi.personalRankings![0].rankings[0].rewards.map((r) => r.amount)).toEqual([
      20000, 10, 3,
    ]);
    expect(koi.personalRankings![2].rankings[0].rewards[4]).toMatchObject({
      itemId: 'gems',
      amount: 80000,
    });
    const labyrinth = events().find('the-labyrinth')!;
    expect(labyrinth.zones!.map((z) => [z.name, z.days.join(' and '), z.stages])).toEqual([
      ['Land of Heroes', 'Monday and Tuesday', 600],
      ['Cave of Monsters', 'Wednesday and Thursday', 200],
      ['Charm Mine', 'Wednesday and Thursday', 250],
      ['Research Center', 'Friday and Saturday', 300],
      ['Gear Forge', 'Friday and Saturday', 250],
      ['Gaia Heart', 'Sunday', 750],
    ]);
    expect(labyrinth.zones!.reduce((sum, z) => sum + z.stages!, 0)).toBe(2350);
    expect(labyrinth.zones!.map((z) => z.troops)).toEqual([
      'Labyrinth Explorers',
      'Labyrinth Explorers with Apex Infantry, Apex Lancers, and Apex Marksmen at Lv. 10',
      'Labyrinth Explorers with Apex Infantry, Apex Lancers, and Apex Marksmen at Lv. 10',
      'Labyrinth Explorers, with troops above Lv. 10 once unlocked',
      'Labyrinth Explorers',
      'Your own troops',
    ]);
    const gaiaHeart = labyrinth.zones!.find((z) => z.name === 'Gaia Heart')!;
    expect(gaiaHeart.statSources.split(', ')).toHaveLength(16);
    expect(LABYRINTH_GLOWSTONE_PER_STAGE).toBe(10);
    expect(labyrinth.tiers!.map((t) => t.scoreTotal)).toEqual([
      10, 30, 60, 100, 150, 200, 300, 400, 500, 700, 900, 1200, 1500, 1800,
    ]);
    expect(labyrinth.tiers![1].rewards![0]).toMatchObject({
      decorationId: 'hero-s-sanctun',
      amount: 1,
    });
    expect(labyrinth.tiers![4].rewards![0]).toMatchObject({
      itemId: 'lucky-hero-gear-chest',
      amount: 10,
    });
    expect(labyrinth.shopCurrencyItemId).toBe('glowstone');
    expect(labyrinth.shop!.map((o) => [o.cost, o.limit])).toEqual([
      [2500, 1],
      [1500, 3],
      [50, 100],
      [500, 5],
      [250, 20],
      [250, 20],
      [500, 5],
      [50, 10],
      [250, 5],
      [1000, 10],
      [400, 40],
    ]);
    expect(events().find('icefire-warhymn-league')!.shopCurrencyItemId).toBe('warhymn-testament');
    [labyrinth, events().find('icefire-warhymn-league')!].forEach((e) =>
      expect(items().find(e.shopCurrencyItemId!)).toBeDefined(),
    );
    const hunter = events().find('treasure-hunter')!;
    expect(hunter.missions!.map((m) => m.points)).toEqual([5, 5, 6, 10]);
    expect(hunter.missionPointsLabel).toBe('Pickaxes');
    expect(hunter.tiers!.map((t) => t.scoreTotal)).toEqual([
      2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100,
    ]);
    expect(hunter.tiers![20].rewards![0]).toMatchObject({ itemId: 'mithril', amount: 20 });
    const [common, supreme] = hunter.personalRankings![0].rankings;
    expect(common.rewards.map((r) => r.amount)).toEqual([36, 36, 72, 70, 70]);
    expect(supreme.rewards.map((r) => r.amount)).toEqual([72, 72, 144, 140, 140]);
    expect(hunter.rewards!.some((r) => r.itemId === 'steel' && r.amount === 200)).toBe(true);
    const route = events().find('tundra-trade-route')!;
    expect(route.refreshes!.map((r) => r.gemCost)).toEqual([100, 200, 300, 400, 500, 500]);
    route.refreshes!.forEach((r) =>
      expect(Object.values(r.chances).reduce((sum, n) => sum + n, 0)).toBe(100),
    );
    expect(route.refreshes![5].chances).toEqual({ Mythic: 100 });
    expect(route.tiers).toBeUndefined();
    const station = events().find('tundra-trading-station-guide')!;
    expect(station.shopCurrencyItemId).toBe('trade-voucher');
    expect(station.shop).toHaveLength(19);
    expect(station.shop![0]).toMatchObject({ cost: 20000, limit: 3 });
    expect(station.shop![18]).toMatchObject({ cost: 10, limit: 99999 });
    expect(
      station.shop!.filter((o) => o.reward.itemId === undefined).map((o) => o.reward.name),
    ).toEqual([
      'Custom Hero Widget Chest (S8)',
      'Custom Hero Widget Chest (S7)',
      'Custom Hero Widget Chest (S6)',
    ]);
    expect(station.tiers!.map((t) => t.rewards![0].amount)).toEqual([
      6, 10, 100, 50, 200, 300, 400,
    ]);
    const wheel = events().find('lucky-wheel')!;
    expect(wheel.tiers!.map((t) => t.scoreTotal)).toEqual([5, 15, 35, 70, 120]);
    expect(wheel.rewards).toHaveLength(11);
    const beasts = events().find('defeat-nearby-beasts')!;
    expect(beasts.days![0].scoring.map((s) => s.points)).toEqual([1, 3]);
    expect(beasts.days![0].milestones!.map((m) => m.scoreTotal)).toEqual([1, 30, 50, 80]);
    expect(beasts.days).toHaveLength(2);
    expect(beasts.days!.map((d) => d.day)).toEqual(['below-gen-5', 'gen-5-plus']);
    expect(beasts.days![1].milestones![3].rewards![0]).toMatchObject({
      itemId: 'charm-guide',
      amount: 12,
    });
    expect(beasts.days![1].milestones![3].rewards!.slice(2)).toEqual([
      { name: 'Shot Token', itemId: 'shot-token', amount: 1 },
      { name: 'Energizing Potion', itemId: 'energizing-potion', amount: 5 },
    ]);
    expect(beasts.days![0].milestones![3].rewards![3]).toMatchObject({
      itemId: 'chief-stamina',
    });
    expect(beasts.personalRankings![1].rankings[0].rewards[0]).toMatchObject({
      itemId: 'mythic-general-decoration-component',
      amount: 10,
    });
    expect(beasts.personalRankings!.map((t) => t.rankings.length)).toEqual([8, 8]);
    expect(
      events()
        .find('flame-and-fang')!
        .missions!.map((m) => m.points),
    ).toEqual([10, 1]);
    const fang = events().find('flame-and-fang')!;
    expect(fang.shopCurrencyItemId).toBe('crystallite-core');
    expect(fang.shop![2].reward).toMatchObject({ itemId: 'fire-crystal-shard', amount: 8 });
    expect(fang.shop!.map((o) => [o.cost, o.limit])).toEqual([
      [20, 2],
      [5, 6],
      [3, 6],
      [1, 30],
      [1, 30],
      [1, 30],
      [1, 30],
      [3, 20],
      [4, 5],
      [4, 5],
      [4, 5],
    ]);
    const brawl = events().find('wild-brawl')!;
    expect(brawl.missions).toHaveLength(10);
    expect(brawl.missions!.map((m) => m.points)).toEqual([
      1000, 1000, 1000, 1000, 1000, 1000, 1000, 1500, 1500, 5000,
    ]);
    expect(brawl.shopCurrencyName).toBe('Pioneer Badge');
    expect(brawl.missions![5].rewards![3]).toMatchObject({ itemId: 'shot-token', amount: 1 });
    expect(brawl.missions![9].rewards![3]).toMatchObject({ itemId: 'shot-token', amount: 3 });
    expect(brawl.shop!.map((o) => [o.cost, o.limit])).toEqual([
      [250, 60],
      [150, 100],
      [5000, 3],
      [500, 30],
      [500, 30],
      [6000, 5],
      [1000, 15],
      [500, 30],
    ]);
    expect(events().find('tundra-games')!.phases).toHaveLength(7);
    expect(events().find('stand-of-arms')!.personalRankings![0].rankings).toHaveLength(8);
    expect(
      events()
        .find('stand-of-arms')!
        .days![0].milestones!.map((m) => m.scoreTotal),
    ).toEqual([100, 2000, 7500, 16000]);
    expect(events().find('snowbusters')!.frequency).toBe('Monthly');
    expect(
      events()
        .find('snowbusters')!
        .rewards!.some((r) => r.decorationId === 'snowbuster-arena'),
    ).toBe(true);
    expect(events().find('lucky-wheel')!.shop).toBeUndefined();
    const games = events().find('tundra-games')!;
    expect(games.days).toHaveLength(7);
    expect(games.days![3].milestones!.map((m) => m.scoreTotal)).toEqual([
      26000, 55000, 98000, 169000,
    ]);
    expect(games.personalRankings).toHaveLength(3);
    const dropTotal = (note: string) =>
      games
        .rewards!.filter((r) => r.note?.startsWith(note))
        .reduce((sum, r) => sum + parseFloat(/([\d.]+)% chance/.exec(r.note!)![1]), 0);
    ['Brawler Buddy win', 'Brawler Buddy attack', 'Arctic Crusher attack'].forEach((n) =>
      expect(dropTotal(n)).toBeCloseTo(100),
    );
    expect(events().find('hero-rally')!.rewards).toHaveLength(1);
    const trusted = events().find('trusted-chief')!;
    expect(trusted.days![0].milestones!.map((m) => m.scoreTotal)).toEqual([100, 2000, 7500, 16000]);
    expect(trusted.days![0].scoring.map((x) => x.points)).toEqual([3, 1, 1, 1]);
    expect(trusted.personalRankings![0].rankings).toHaveLength(8);
    const powerUp = events().find('power-up')!;
    expect(powerUp.days![1].milestones!.map((m) => m.scoreTotal)).toEqual([
      1000, 150000, 290000, 450000,
    ]);
    expect(
      events()
        .find('grow-your-heroes')!
        .days![0].scoring.map((x) => x.points),
    ).toEqual([15, 50, 125]);
    expect(
      events()
        .find('develop-new-tech')!
        .days![0].milestones!.map((m) => m.scoreTotal),
    ).toEqual([10, 240, 610, 1170]);
    expect(events().find('war-preparation')!.days![0].milestones![2].rewards![0]).toMatchObject({
      amount: 16,
    });
    const chief = events().find('hall-of-chief')!;
    expect(chief.days).toHaveLength(13);
    expect(chief.days![2].scoring.map((x) => x.points)).toEqual([
      90, 120, 180, 265, 385, 595, 830, 1130, 1485, 1960,
    ]);
    const hallOfHeroes = events().find('hall-of-heroes')!;
    expect(hallOfHeroes.shopCurrencyItemId).toBe('mark-of-valor');
    expect(hallOfHeroes.shops!.map((x) => x.name)).toEqual(
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `Generation ${n} shop`),
    );
    expect(hallOfHeroes.shops![0].offers.map((o) => [o.cost, o.limit])).toEqual([
      [10, 370],
      [12, 100],
      [10, 370],
      [3, 420],
      [1, 10],
    ]);
    expect(hallOfHeroes.shop).toBeUndefined();
    expect(
      hallOfHeroes
        .shops![2].offers.map((o) => o.reward.itemId)
        .filter((id) => id?.startsWith('hero-shard-gen-')),
    ).toEqual([
      'hero-shard-gen-3a',
      'hero-shard-gen-2a',
      'hero-shard-gen-2b',
      'hero-shard-gen-2c',
      'hero-shard-gen-1a',
      'hero-shard-gen-1b',
    ]);
    expect(
      hallOfHeroes
        .shops![2].offers.map((o) => o.reward.itemId)
        .filter((id) => id?.startsWith('hero-shard-gen-')),
    ).toEqual([
      'hero-shard-gen-3a',
      'hero-shard-gen-2a',
      'hero-shard-gen-2b',
      'hero-shard-gen-2c',
      'hero-shard-gen-1a',
      'hero-shard-gen-1b',
    ]);
    expect(hallOfHeroes.shops![4].offers.map((o) => o.reward.itemId)).toEqual([
      'hero-shard-gen-5',
      'mythic-general-hero-shard',
      'hero-shard-chest-s4',
      'hero-widget-chest-s4',
      'hero-shard-chest-s3',
      'hero-widget-chest-s3',
      'hero-shard-chest-s2',
      'hero-widget-chest-s2',
      'hero-shard-chest-s1',
      'hero-widget-chest-s1',
      'epic-general-hero-shard',
      'hero-xp',
    ]);
    const fortune = events().find('mia-fortune')!;
    expect(fortune.tiers!.map((t) => t.scoreTotal)).toEqual([20, 100, 250, 750]);
    const crystal = events().find('crystal-reactivation-2')!;
    expect(crystal.shopCurrencyItemId).toBe('fire-crystal-ember-2');
    expect(crystal.shops!.map((x) => x.offers.length)).toEqual([5, 6, 6, 6]);
    expect(crystal.shops![0].offers[4]).toMatchObject({ cost: 500, limit: 1 });
    expect(crystal.shops![0].offers[4].contents![0]).toMatchObject({
      itemId: 'fire-crystal',
      amount: 300,
    });
    expect(crystal.rewards!.map((x) => x.amount)).toEqual([5, 10, 20, 50, 100, 200]);
    const whisperer = events().find('beast-whisperer')!;
    expect(whisperer.missions).toHaveLength(75);
    expect(whisperer.missions![4].rewards!.map((x) => x.itemId)).toEqual([
      'gems',
      'taming-manual',
      'pet-food',
      'advanced-wild-mark',
    ]);
    const tundra = events().find('return-to-tundra')!;
    expect(tundra.missions).toHaveLength(15);
    expect(tundra.tiers!.map((x) => x.scoreTotal)).toEqual([5, 10, 20, 40, 65]);
    expect(events().find('symphony-of-change')!.missions).toHaveLength(15);
    const journey = events().find('journey-of-light')!;
    expect(journey.tiers!.map((t) => t.scoreTotal)).toEqual([
      3, 10, 20, 30, 50, 70, 100, 150, 200, 270, 420, 570, 720, 900,
    ]);
    expect(journey.tiers![9].rewards![0]).toMatchObject({
      itemId: 'random-chief-charm-material-chest',
      amount: 40,
    });
    expect(journey.rewards!.filter((x) => x.itemId?.endsWith('radiance-treasure'))).toHaveLength(4);
    expect(journey.tiers![13].rewards![0]).toMatchObject({
      itemId: 'gear-boost-custom-chest',
      amount: 20,
    });
    expect(
      events()
        .find('working-overtime-2')!
        .days![1].milestones!.map((x) => x.scoreTotal),
    ).toEqual([10, 800, 2000, 4000]);
    const generationHeroes = events().find('heros-mission')!.heroByGeneration!;
    expect(generationHeroes.map((x) => x.generation)).toEqual([
      4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
    ]);
    expect(generationHeroes.map((x) => x.heroId)).toEqual([
      'philly',
      'greg',
      'ahmose',
      'norah',
      'wayne',
      'edith',
      'sonya',
      'xura',
      'gregory',
      'lloyd',
      'ligeia',
      'gisela',
    ]);
    generationHeroes.forEach((x) => expect(heroData().find(x.heroId)).toBeDefined());
    expect(generationHeroes[0].shardItemId).toBe('hero-shard-gen-2b');
    const frosty = events().find('frosty-fortune-skin-event')!;
    expect(frosty.shop).toBeUndefined();
    expect(frosty.rewards!.filter((x) => x.skinId !== undefined).map((x) => x.skinId)).toEqual([
      'snowmobile',
      'brute-mammamoth',
    ]);
    const dawn = events().find('vision-of-dawn')!;
    expect(dawn.missions).toBeUndefined();
    expect(dawn.tiers).toBeUndefined();
    const [before, fireCrystalAge] = dawn.versions!;
    expect([before.name, fireCrystalAge.name]).toEqual([
      'Before Fire Crystal age',
      'Fire Crystal age',
    ]);
    const chestNames = [
      'First chest',
      'Second chest',
      'Third chest',
      'Fourth chest',
      'Fifth chest',
    ];
    expect(before.tiers!.map((t) => t.name)).toEqual(chestNames);
    expect(before.tiers![4].rewards![0]).toMatchObject({
      itemId: 'war-chant-custom-chest',
      amount: 3,
    });
    expect(before.missions).toHaveLength(9);
    expect(fireCrystalAge.tiers!.map((t) => t.name)).toEqual(chestNames);
    expect(fireCrystalAge.tiers!.map((t) => t.scoreTotal)).toEqual([10, 30, 50, 80, 110]);
    expect(fireCrystalAge.tiers!.map((t) => t.rewards!.map((r) => [r.itemId, r.amount]))).toEqual([
      [
        ['gems', 1000],
        ['chief-stamina', 5],
      ],
      [
        ['speedup-general-3h', 1],
        ['chief-stamina', 5],
      ],
      [
        ['enhancement-xp-component-100', 5],
        ['chief-stamina', 5],
      ],
      [
        ['fire-crystal', 15],
        ['chief-stamina', 5],
      ],
      [
        ['war-chant-custom-chest', 3],
        ['chief-stamina', 20],
      ],
    ]);
    expect(fireCrystalAge.missions!.map((m) => [m.name, m.points])).toEqual([
      ['Defeat 15 Beasts', 4],
      ['Call rally and hunt down 3 Polar Terrors', 2],
      ['Call rally and hunt down 10 Polar Terrors', 4],
      ['Gather 3,000,000 resources', 2],
      ['Gather 10,000,000 resources', 4],
      ['Use Epic Recruitment 10 times', 4],
      ['Use Epic Recruitment 30 times', 10],
      ['Defeat 5 Beasts', 2],
      ['Use Advanced Recruitment 10 times', 2],
      ['Make any payment 1 time', 20],
    ]);
    expect(
      fireCrystalAge.missions!.map((m) => m.rewards!.map((r) => [r.itemId, r.amount])),
    ).toEqual([
      [
        ['mythic-exploration-skill-manual', 2],
        ['speedup-general-5m', 5],
        ['speedup-construction-5m', 5],
      ],
      [
        ['hero-xp', 2],
        ['coal', 20],
        ['iron', 5],
      ],
      [
        ['enhancement-xp-component-100', 3],
        ['speedup-general-5m', 5],
        ['speedup-research-5m', 5],
      ],
      [
        ['hero-xp', 2],
        ['meat', 10],
        ['wood', 10],
      ],
      [
        ['mythic-expedition-skill-manual', 2],
        ['speedup-general-5m', 5],
        ['speedup-troop-5m', 5],
      ],
      [
        ['speedup-construction-5m', 10],
        ['speedup-research-5m', 10],
        ['speedup-troop-5m', 10],
      ],
      [
        ['mythic-general-hero-shard', 2],
        ['fire-crystal', 5],
        ['lv-2-custom-resource-chest', 10],
      ],
      [
        ['hero-xp', 2],
        ['meat', 10],
        ['wood', 10],
      ],
      [
        ['gems', 300],
        ['coal', 20],
        ['iron', 5],
      ],
      [
        ['war-chant-custom-chest', 1],
        ['fire-crystal', 10],
        ['gold-key', 2],
      ],
    ]);
    const hopeInOneDay = fireCrystalAge.missions!.reduce((sum, m) => sum + m.points, 0);
    expect(hopeInOneDay).toBe(54);
    for (const m of fireCrystalAge.missions!) {
      for (const r of m.rewards!) expect(items().find(r.itemId!)).toBeDefined();
    }
    expect(dawn.missionPointsLabel).toBe('Hope points');
    expect(events().find('romance-season')!.phases).toHaveLength(3);
    const dream = events().find('dreamscape-memory')!;
    expect(dream.rewards!.map((x) => x.skinId ?? x.decorationId).filter(Boolean)).toEqual([
      'cloud-fantasy',
      'ninja-meow',
      'dream-odyssey',
      'dream-nest',
    ]);
    const adventure = events().find('tundra-adventure')!;
    expect(adventure.tiers!.slice(0, 10).map((t) => t.scoreTotal)).toEqual([
      30, 60, 120, 180, 300, 600, 900, 1200, 1500, 2000,
    ]);
    const adventureChance = (name: string) =>
      adventure
        .tiers!.find((t) => t.name === name)!
        .rewards!.reduce((sum, r) => sum + parseFloat(/([\d.]+)% chance/.exec(r.note!)![1]), 0);
    expect(adventureChance('Treasure Tile')).toBeCloseTo(100);
    expect(adventureChance('Event Tile')).toBeCloseTo(94);
    expect(adventure.phases).toHaveLength(4);
    expect(adventure.missions!.filter((m) => m.group === 'Odyssey of Adventure')).toHaveLength(15);
    expect(
      events()
        .find('tundra-album-2')!
        .tiers!.map((t) => t.scoreTotal),
    ).toEqual([60, 120, 250, 2500]);
    expect(
      events()
        .find('silver-shell-events')!
        .rewards!.some((x) => x.decorationId === 'ski-resort'),
    ).toBe(true);
    expect(events().find('shining-city-pack')!.duration).toBe('5 days');
    const merger = events().find('state-merger')!;
    expect(merger.missions!.filter((m) => m.rewards !== undefined)).toHaveLength(97);
    expect(merger.missions!.filter((m) => m.group.startsWith('A New Beginning'))).toHaveLength(9);
    expect(merger.tiers!.map((t) => t.scoreTotal)).toEqual([5, 20, 40, 60, 80]);
    expect(merger.missions![0].rewards![0]).toMatchObject({
      name: 'Lucky Wheel hero shard',
      amount: 10,
    });
    expect(merger.missions![1].rewards!.map((r) => r.itemId)).toEqual([
      'speedup-construction-5m',
      'meat',
      'wood',
      'coal',
      'iron',
    ]);
    expect(events().find('state-transfer-event')!.phases).toHaveLength(3);
    expect(events().find('vault-of-enigma')!.duration).toBe('5 days');
    const mission = events().find('heros-mission')!;
    expect(mission.tiers!.map((t) => t.scoreTotal)).toEqual([1, 3, 5, 7, 10]);
    expect(mission.tiers![4].rewards).toContainEqual({
      name: 'Lucky Hero Gear Chest',
      itemId: 'lucky-hero-gear-chest',
      amount: 2,
    });
    expect(events().find('the-labyrinth')!.phases).toHaveLength(4);
    expect(events().find('brothers-in-arms')!.duration).toContain('Friday');
    const arms = events().find('brothers-in-arms')!;
    expect(arms.days![0].scoring.map((x) => x.points)).toEqual([
      1, 1, 2, 3, 4, 5, 7, 9, 11, 13, 15,
    ]);
    expect(arms.days![0].milestones!.map((m) => m.scoreTotal)).toEqual([1000, 18000, 44000, 89000]);
    expect(arms.personalRankings![0].rankings.map((x) => x.rewards[0].amount)).toEqual([
      20000, 12000, 7200, 4500, 2500, 1500, 800, 400,
    ]);
  });
});

describe('scoring action item ids', () => {
  const actions = events()
    .get()
    .flatMap((e) => (e.days ?? []).flatMap((d) => d.scoring));
  const idOf = (eventId: string, action: string) =>
    events()
      .find(eventId)!
      .days!.flatMap((d) => d.scoring)
      .find((a) => a.action === action)?.itemId;

  it('resolves every item id through items()', () => {
    const linked = actions.filter((a) => a.itemId !== undefined);
    expect(linked).toHaveLength(147);
    for (const action of linked) expect(items().find(action.itemId!)).toBeDefined();
  });

  it('resolves every item of an item group through items()', () => {
    const grouped = actions.filter((a) => a.itemIds !== undefined);
    expect(grouped).toHaveLength(69);
    for (const action of grouped) {
      expect(action.itemId).toBeUndefined();
      expect(action.itemIds!.length).toBeGreaterThan(1);
      for (const id of action.itemIds!) expect(items().find(id)).toBeDefined();
    }
  });

  it('links the Use actions that name one item', () => {
    expect(idOf('svs-state-of-power', 'Use 1 Refined Fire Crystal to upgrade buildings')).toBe(
      'refined-fire-crystal',
    );
    expect(idOf('svs-state-of-power', 'Use 1 Fire Crystal Shard for Research')).toBe(
      'fire-crystal-shard',
    );
    expect(idOf('svs-state-of-power', 'Use 1 Hero Gear Essence Stone')).toBe('essence-stones');
    expect(idOf('svs-state-of-power', 'Use 1 Mithril')).toBe('mithril');
  });

  it('leaves only the Hero Exclusive Gear Widget actions without an item link', () => {
    const unlinked = actions.filter(
      (a) => a.itemId === undefined && a.itemIds === undefined && a.action.startsWith('Use '),
    );
    expect(unlinked).toHaveLength(13);
    expect(new Set(unlinked.map((a) => a.action))).toEqual(
      new Set(['Use 1 Widget of any Hero Exclusive Gear']),
    );
  });

  it('links the hero shard actions to the general shard of their rarity', () => {
    const shardActions = actions.filter((a) =>
      /^Use (\d+ )?(Rare|Epic|Mythic) Hero Shard/.test(a.action),
    );
    expect(shardActions).toHaveLength(45);
    for (const action of shardActions) {
      const rarity = /(Rare|Epic|Mythic)/.exec(action.action)![1].toLowerCase();
      expect(action.itemId).toBe(`${rarity}-general-hero-shard`);
    }
  });

  it('links the expert sigil actions to every named sigil but the Common one', () => {
    const sigilActions = actions.filter((a) => a.action.startsWith('Use any 1 Expert Sigil'));
    expect(sigilActions).toHaveLength(4);
    const named = items()
      .get()
      .filter((i) => i.category === 'Experts' && i.name.endsWith('Sigil'))
      .map((i) => i.id)
      .filter((id) => id !== 'common-expert-sigil');
    expect(named).toHaveLength(11);
    for (const action of sigilActions) expect(action.itemIds).toEqual(named);
  });

  it('links Epic Recruitment to the Platinum Key and Advanced Recruitment to the Gold Key', () => {
    const recruit = actions.filter((a) => /Recruitment 1 time$/.test(a.action));
    expect(recruit).toHaveLength(4);
    for (const action of recruit) {
      expect(action.itemId).toBe(action.action.includes('Epic') ? 'platinum-key' : 'gold-key');
    }
  });

  it('links the speedup minute actions to the speedups of their own type', () => {
    const speedupIds = (type: string) =>
      items()
        .get()
        .filter((i) => i.speedup?.type === type)
        .map((i) => i.id);
    const typeOf = (action: string) =>
      action.includes('Learn Expert Skills')
        ? 'learning'
        : action.includes('Construction')
          ? 'construction'
          : action.includes('Research')
            ? 'research'
            : 'troop';
    const speedupActions = actions.filter((a) =>
      /^Use 1m (of )?(Speedups?|\w+ Speedup)/.test(a.action),
    );
    expect(speedupActions).toHaveLength(65);
    for (const action of speedupActions) {
      expect(action.itemIds).toEqual(speedupIds(typeOf(action.action)));
    }
    expect(speedupIds('general')).toHaveLength(5);
    expect(
      speedupActions.some((a) => a.itemIds!.some((id) => id.startsWith('speedup-general'))),
    ).toBe(false);
  });

  it('only links actions that start with Use', () => {
    for (const action of actions.filter((a) => a.itemId !== undefined || a.itemIds !== undefined)) {
      expect(action.action.startsWith('Use ')).toBe(true);
    }
  });
});

describe('score units', () => {
  it('sets the unit on the six events whose targets are not points', () => {
    const withUnit = Object.fromEntries(
      events()
        .get()
        .filter((e) => e.scoreUnit !== undefined)
        .map((e) => [e.id, e.scoreUnit]),
    );
    expect(withUnit).toEqual({
      'journey-of-light': 'flights',
      'lucky-wheel': 'spins',
      'heros-mission': 'reapers',
      'the-labyrinth': 'Labyrinth Cores',
      'tundra-album-2': 'recycle tokens',
      'mia-fortune': 'Fortune Tokens',
    });
  });
});

describe('result shapes', () => {
  const CORE = ['svs-state-of-power', 'alliance-showdown', 'king-of-icefield', 'hall-of-chief'];
  const withShape = events()
    .get()
    .filter((e) => !CORE.includes(e.id));
  const idsOf = (shape: string) =>
    withShape.filter((e) => e.resultShape === shape).map((e) => e.id);

  it('leaves the four Core events without a shape', () => {
    for (const id of CORE) expect(events().find(id)!.resultShape).toBeUndefined();
  });

  it('gives every other event a shape', () => {
    expect(withShape).toHaveLength(61);
    for (const event of withShape) expect(event.resultShape).toBeDefined();
  });

  it('counts the events of each shape', () => {
    expect(idsOf('ranking')).toHaveLength(21);
    expect(idsOf('milestones')).toHaveLength(16);
    expect(idsOf('tier')).toHaveLength(5);
    expect(idsOf('waves')).toHaveLength(1);
    expect(idsOf('participation')).toHaveLength(18);
  });

  it('names the tier and waves events', () => {
    expect(idsOf('tier').sort()).toEqual([
      'alliance-championship',
      'canyon-clash',
      'foundry-battle',
      'mercenary-prestige',
      'tundra-arms-league',
    ]);
    expect(idsOf('waves')).toEqual(['crazy-joe']);
  });

  it('follows the data of each event', () => {
    for (const event of withShape) {
      const hasRanking =
        (event.personalRankings?.length ?? 0) > 0 || (event.allianceRankings?.length ?? 0) > 0;
      const hasTierRanking = (event.tiers ?? []).some((t) => (t.rankings?.length ?? 0) > 0);
      if (event.resultShape === 'waves') expect(event.waves?.length).toBeGreaterThan(0);
      if (event.resultShape === 'tier') expect(hasTierRanking).toBe(true);
      if (event.resultShape === 'ranking') expect(hasRanking && !hasTierRanking).toBe(true);
      if (event.resultShape === 'participation') {
        expect(hasRanking || hasTierRanking).toBe(false);
        expect(event.missions).toBeUndefined();
        expect((event.tiers ?? []).some((t) => t.scoreTotal !== undefined)).toBe(false);
      }
    }
  });
});

describe('eventRankingTables', () => {
  const tablesOf = (id: string) => eventRankingTables(events().find(id)!);

  it('lists the ranking tables of State vs State with a scope from the name', () => {
    const tables = tablesOf('svs-state-of-power');
    expect(tables.map((t) => t.id)).toEqual([
      'tier-1',
      'tier-2',
      'tier-3',
      'tier-4',
      'tier-5',
      'tier-6',
      'tier-7',
    ]);
    expect(tables.map((t) => t.scope)).toEqual([
      'personal',
      'personal',
      'personal',
      'alliance',
      'alliance',
      'alliance',
      undefined,
    ]);
    expect(tables[0].name).toBe('Stage personal ranking (each day)');
  });

  it('lists the personal tables of King of Icefield with their basis and no name', () => {
    const tables = tablesOf('king-of-icefield');
    expect(tables.map((t) => t.id)).toEqual([
      'personal-1',
      'personal-2',
      'personal-3',
      'personal-4',
    ]);
    for (const table of tables) {
      expect(table.scope).toBe('personal');
      expect(table.basedOn).toBeDefined();
      expect(table.name).toBeUndefined();
    }
  });

  it('lists the two personal tables of Hall of Chief', () => {
    expect(tablesOf('hall-of-chief').map((t) => t.id)).toEqual(['personal-1', 'personal-2']);
  });

  it('lists the alliance table and the unscoped star rating tiers of Alliance Showdown', () => {
    const tables = tablesOf('alliance-showdown');
    expect(tables.map((t) => t.id)).toEqual(['alliance', 'tier-1', 'tier-2', 'tier-3', 'tier-4']);
    expect(tables[0].scope).toBe('alliance');
    expect(tables[1].scope).toBeUndefined();
  });

  it('lists personal, alliance, and later alliance tables in that order', () => {
    expect(tablesOf('crazy-joe').map((t) => t.id)).toEqual([
      'personal-1',
      'alliance',
      'alliance-update-1',
    ]);
    expect(tablesOf('crazy-joe')[2].name).toBe('After the server update');
  });

  it('skips tiers that hold no rankings', () => {
    expect(events().find('lucky-wheel')!.tiers!.length).toBeGreaterThan(0);
    expect(tablesOf('lucky-wheel')).toEqual([]);
  });

  it('lists the personal and alliance ranking tables of a tier with their scope', () => {
    const tables = tablesOf('alliance-mobilization');
    expect(tables.map((t) => [t.id, t.scope, t.name])).toEqual([
      ['tier-4-personal', 'personal', 'Elite'],
      ['tier-4-alliance', 'alliance', 'Elite'],
    ]);
    const elite = events().find('alliance-mobilization')!.tiers![3];
    expect(tables[0].rankings).toBe(elite.personalRankings);
    expect(tables[1].rankings).toBe(elite.allianceRankings);
  });

  it('gives an empty array for an event with no ranking', () => {
    expect(tablesOf('wild-brawl')).toEqual([]);
  });

  it('reuses the ranking arrays of the event', () => {
    const event = events().find('king-of-icefield')!;
    expect(eventRankingTables(event)[0].rankings).toBe(event.personalRankings![0].rankings);
  });
});

describe('event schedules', () => {
  const withSchedule = () =>
    events()
      .get()
      .filter((e) => e.schedule);
  const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  it('gives 50 of the 65 events a schedule', () => {
    expect(withSchedule()).toHaveLength(50);
  });

  it('leaves the schedule out of the events that no source gives a usable one for', () => {
    expect(
      events()
        .get()
        .filter((e) => !e.schedule)
        .map((e) => e.id)
        .sort(),
    ).toEqual([
      'deadshot',
      'develop-new-tech',
      'develop-new-tech-2',
      'dreamscape-memory',
      'frostdragon-tyrant',
      'frosty-fortune-skin-event',
      'home-beyond',
      'return-to-tundra',
      'silver-shell-events',
      'stand-of-arms',
      'the-labyrinth',
      'trial-event',
      'tundra-album-2',
      'tundra-games',
      'tundra-star',
    ]);
  });

  it('has a repeat rule or a run on every schedule, in a valid shape', () => {
    for (const { id, schedule } of withSchedule()) {
      expect(schedule!.repeat !== undefined || schedule!.runs !== undefined).toBe(true);
      const repeat = schedule!.repeat;
      if (repeat?.kind === 'every') {
        expect(repeat.every).toBeGreaterThan(0);
        expect(['hours', 'days', 'weeks', 'months']).toContain(repeat.unit);
      }
      if (repeat?.kind === 'weekly') expect(repeat.weekdays!.length).toBeGreaterThan(0);
      for (const run of schedule!.runs ?? []) {
        expect([id, run.length > 0]).toEqual([id, true]);
        expect(['minutes', 'hours', 'days']).toContain(run.unit);
        if (run.startWeekday) expect(WEEKDAYS).toContain(run.startWeekday);
        if (run.startTimeUtc) expect(run.startTimeUtc).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      }
    }
  });

  it('matches the length of a run to a simple duration text of the wiki', () => {
    const simple = withSchedule().filter((e) => /^\d+ days?\.?$/.test(e.duration ?? ''));
    expect(simple.length).toBeGreaterThan(10);
    for (const event of simple) {
      const days = Number(event.duration!.match(/^\d+/)![0]);
      expect(event.schedule!.runs).toEqual([
        expect.objectContaining({ length: days, unit: 'days' }),
      ]);
    }
  });

  it('matches the repeat rule to a frequency text that says every two weeks', () => {
    const twoWeeks = [
      'foundry-battle',
      'hall-of-chief',
      'hall-of-heroes',
      'heros-mission',
      'lucky-wheel',
      'sunfire-castle',
    ];
    for (const id of twoWeeks) {
      expect(events().find(id)!.frequency).toMatch(/two weeks|2 weeks/i);
      expect(events().find(id)!.schedule!.repeat).toEqual({
        kind: 'every',
        every: 2,
        unit: 'weeks',
      });
    }
  });

  it('matches the repeat rule to a frequency text that says every 4 weeks', () => {
    const fourWeeks = [
      'canyon-clash',
      'mercenary-prestige',
      'svs-state-of-power',
      'tundra-trade-route',
      'wild-brawl',
    ];
    for (const id of fourWeeks) {
      expect(events().find(id)!.frequency).toMatch(/4 weeks/i);
      expect(events().find(id)!.schedule!.repeat).toEqual({
        kind: 'every',
        every: 4,
        unit: 'weeks',
      });
    }
  });

  it('gives Mercenary Prestige a run of 3 days, and Lucky Wheel 3 days from Tuesday', () => {
    expect(events().find('mercenary-prestige')).toMatchObject({
      duration: '3 days',
      schedule: { runs: [{ length: 3, unit: 'days' }] },
    });
    expect(events().find('lucky-wheel')!.schedule!.runs).toEqual([
      { length: 3, unit: 'days', startWeekday: 'tuesday' },
    ]);
  });

  it('gives Hall of Chief two runs, one for each season', () => {
    expect(events().find('hall-of-chief')!.schedule).toEqual({
      repeat: { kind: 'every', every: 2, unit: 'weeks' },
      runs: [
        { label: 'Season 1', length: 6, unit: 'days' },
        { label: 'Season 2', length: 7, unit: 'days' },
      ],
    });
  });

  it('gives Frostfire Mine a run of 30 minutes at each of its seven time slots', () => {
    const { repeat, runs } = events().find('frostfire-mine')!.schedule!;
    expect(repeat).toEqual({ kind: 'every', every: 1, unit: 'days' });
    expect(runs!.map((r) => r.startTimeUtc)).toEqual([
      '02:00',
      '05:00',
      '11:00',
      '14:00',
      '16:00',
      '18:00',
      '21:00',
    ]);
    expect(runs!.every((r) => r.length === 30 && r.unit === 'minutes')).toBe(true);
  });

  it('gives Bear Hunt a repeat of 47.5 hours and a run of 30 minutes', () => {
    expect(events().find('bear-hunt')!.schedule).toEqual({
      repeat: { kind: 'every', every: 47.5, unit: 'hours' },
      runs: [{ length: 30, unit: 'minutes' }],
    });
  });

  it('gives Alliance Championship a weekly run from Monday 00:00 UTC for seven days', () => {
    expect(events().find('alliance-championship')!.schedule).toEqual({
      repeat: { kind: 'every', every: 1, unit: 'weeks' },
      runs: [{ length: 7, unit: 'days', startWeekday: 'monday', startTimeUtc: '00:00' }],
    });
  });

  it('gives Icefire Warhymn League a Sunday preview and a competition from Monday', () => {
    expect(events().find('icefire-warhymn-league')!.schedule!.runs).toEqual([
      { label: 'Preview', length: 24, unit: 'hours', startWeekday: 'sunday' },
      { label: 'Competition', length: 6, unit: 'days', startWeekday: 'monday' },
    ]);
  });

  it('marks a single run event as not repeating when the wiki says once only', () => {
    expect(events().find('beast-whisperer')!.schedule).toEqual({
      repeat: { kind: 'none' },
      runs: [{ length: 7, unit: 'days' }],
    });
  });

  it('repeats Canyon Clash every four weeks, as its frequency text says', () => {
    expect(events().find('canyon-clash')!.frequency).toBe('Every 4 weeks');
    expect(events().find('canyon-clash')!.schedule!.repeat).toEqual({
      kind: 'every',
      every: 4,
      unit: 'weeks',
    });
  });

  it('gives Canyon Clash a Saturday battle after Monday voting, Wednesday registration, and Friday matchmaking', () => {
    expect(events().find('canyon-clash')!.schedule!.runs).toEqual([
      { label: 'Voting', length: 2, unit: 'days', startWeekday: 'monday' },
      { label: 'Registration', length: 2, unit: 'days', startWeekday: 'wednesday' },
      { label: 'Matchmaking', length: 1, unit: 'days', startWeekday: 'friday' },
      { label: 'Battle', length: 60, unit: 'minutes', startWeekday: 'saturday' },
    ]);
  });

  it('gives SvS a Monday to Friday preparation and a Saturday battle in a cycle of four weeks', () => {
    expect(events().find('svs-state-of-power')!.schedule).toEqual({
      repeat: { kind: 'every', every: 4, unit: 'weeks' },
      runs: [
        { label: 'Preparation', length: 5, unit: 'days', startWeekday: 'monday' },
        {
          label: 'Battle',
          length: 12,
          unit: 'hours',
          startWeekday: 'saturday',
          startTimeUtc: '10:00',
        },
      ],
    });
  });
});

describe('expert extra tiers', () => {
  const withTiers = () =>
    events()
      .get()
      .filter((e) => e.expertTiers);

  it('lists three extra tiers for Dawn Hymn, Blazing Sunrise, and Well Prepared', () => {
    expect(
      withTiers().map((e) => [
        e.id,
        e.expertTiers!.map((t) => [t.expertId, t.skill, t.tier, t.unlockSkillLevel]),
      ]),
    ).toEqual([
      [
        'alliance-mobilization',
        [
          ['baldur', 'Blazing Sunrise', 1, 1],
          ['baldur', 'Blazing Sunrise', 2, 6],
          ['baldur', 'Blazing Sunrise', 3, 10],
        ],
      ],
      [
        'alliance-showdown',
        [
          ['baldur', 'Dawn Hymn', 1, 1],
          ['baldur', 'Dawn Hymn', 2, 6],
          ['baldur', 'Dawn Hymn', 3, 10],
        ],
      ],
      [
        'svs-state-of-power',
        [
          ['valeria', 'Well Prepared', 1, 1],
          ['valeria', 'Well Prepared', 2, 6],
          ['valeria', 'Well Prepared', 3, 10],
        ],
      ],
    ]);
  });

  it('matches each tier to the Extra Tier progression of the skill of the expert', () => {
    for (const event of withTiers()) {
      for (const tier of event.expertTiers!) {
        const skill = experts()
          .find(tier.expertId)!
          .skills.find((s) => s.name === tier.skill)!;
        const values = skill.progressions!.find((p) => p.label === 'Extra Tier')!.values;
        const firstLevel = values.findIndex((v) => v >= tier.tier) + 1;
        expect(tier.unlockSkillLevel).toBe(firstLevel);
      }
    }
  });

  it('gives Dawn Hymn tier 1 a threshold of 200,000 points on days 1 to 4', () => {
    const [tier1, tier2, tier3] = events().find('alliance-showdown')!.expertTiers!;
    expect(tier1.thresholds).toEqual([{ days: ['1', '2', '3', '4'], scoreTotal: 200000 }]);
    expect(tier2.thresholds).toBeUndefined();
    expect(tier3.thresholds).toBeUndefined();
  });

  it('puts the Dawn Hymn tier 1 threshold above the normal milestones of those days', () => {
    const showdown = events().find('alliance-showdown')!;
    for (const dayId of showdown.expertTiers![0].thresholds![0].days) {
      const day = showdown.days!.find((d) => d.day === dayId)!;
      const highest = Math.max(...day.milestones!.map((m) => m.scoreTotal ?? 0));
      expect(highest).toBeLessThan(200000);
    }
  });

  it('keeps the other thresholds out until a source states them', () => {
    for (const event of withTiers()) {
      for (const tier of event.expertTiers!) {
        if (event.id !== 'alliance-showdown' || tier.tier !== 1) {
          expect(tier.thresholds).toBeUndefined();
        }
      }
    }
  });

  it('gives each tier the rewards of its skill at the level that unlocks it', () => {
    for (const event of withTiers()) {
      for (const tier of event.expertTiers!) {
        const skill = experts()
          .find(tier.expertId)!
          .skills.find((s) => s.name === tier.skill)!;
        const bundle = skill.milestoneRewards!.find(
          (m) => m.levelRequired === tier.unlockSkillLevel,
        )!;
        expect(tier.rewards!.map((r) => r.amount)).toEqual(bundle.rewards.map((r) => r.amount));
        for (const reward of tier.rewards!) expect(items().find(reward.itemId!)).toBeDefined();
      }
    }
  });

  it('lists the rewards of Well Prepared, Blazing Sunrise, and Dawn Hymn by tier', () => {
    const rewards = (eventId: string, tier: number) =>
      events()
        .find(eventId)!
        .expertTiers![tier - 1].rewards!.map((r) => [r.itemId, r.amount]);
    expect(rewards('svs-state-of-power', 3)).toEqual([
      ['sunfire-token', 10],
      ['common-expert-sigil', 2],
      ['fiery-heart', 2],
      ['speedup-learning-5m', 20],
    ]);
    expect(rewards('alliance-mobilization', 2)).toEqual([
      ['essence-stones', 10],
      ['enhancement-xp-component-100', 10],
    ]);
    expect(rewards('alliance-showdown', 1)).toEqual([
      ['sail-of-conquest', 1],
      ['truck-voucher', 1],
      ['meat', 20],
      ['wood', 20],
    ]);
    expect(rewards('alliance-showdown', 3)).toEqual([
      ['common-expert-sigil', 2],
      ['truck-voucher', 1],
      ['speedup-general-5m', 25],
      ['speedup-troop-5m', 25],
    ]);
  });

  it('names the secured resource packs and the speedups like the other events do', () => {
    const names = events()
      .find('alliance-showdown')!
      .expertTiers!.flatMap((t) => t.rewards!.map((r) => r.name));
    expect(names).toContain('100K Meat (Secured)');
    expect(names).toContain('100K Iron (Secured)');
    expect(names).toContain('5m Training Speedup');
  });
});

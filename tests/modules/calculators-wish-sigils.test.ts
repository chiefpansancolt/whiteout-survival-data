import { calculateWishSigils, WISH_SIGIL_CALCULATOR } from '@/modules/calculators';
import { developmentIndexRewards } from '@/modules/wish-shop';

describe('calculateWishSigils', () => {
  it('gives the same minimum and maximum without the Farm', () => {
    expect(calculateWishSigils({ developmentIndex: 2_750_000 })).toEqual({
      tierId: 'tier-3',
      developmentIndexPerDay: 2000,
      farmPerDay: { min: 0, max: 0 },
      perDay: { min: 2000, max: 2000 },
      perWeek: { min: 14_000, max: 14_000 },
    });
  });

  it('adds four Farm collections of 200 to 400 a day when the Farm is unlocked', () => {
    expect(calculateWishSigils({ developmentIndex: 2_750_000, farmUnlocked: true })).toEqual({
      tierId: 'tier-3',
      developmentIndexPerDay: 2000,
      farmPerDay: { min: 800, max: 1600 },
      perDay: { min: 2800, max: 3600 },
      perWeek: { min: 19_600, max: 25_200 },
    });
  });

  it('treats farmUnlocked false like a missing value', () => {
    expect(calculateWishSigils({ developmentIndex: 100, farmUnlocked: false })).toEqual(
      calculateWishSigils({ developmentIndex: 100 }),
    );
  });

  it('reads the daily Wish Sigils of each tier, including the edges of its range', () => {
    const expected: [number, number][] = [
      [1, 1600],
      [2_000_000, 1600],
      [2_000_001, 1800],
      [3_000_001, 2200],
      [4_000_000, 2400],
      [4_000_001, 2600],
      [9_999_999, 2600],
    ];
    for (const [developmentIndex, sigils] of expected) {
      expect(calculateWishSigils({ developmentIndex }).developmentIndexPerDay).toBe(sigils);
    }
  });

  it('matches the Wish Sigil reward of the tier in the data', () => {
    for (const tier of developmentIndexRewards().get()) {
      const result = calculateWishSigils({ developmentIndex: tier.from });
      expect(result.tierId).toBe(tier.id);
      expect(result.developmentIndexPerDay).toBe(
        tier.rewards.find((r) => r.itemId === 'wish-sigil')!.amount,
      );
    }
  });

  it('exports the Farm constants', () => {
    expect(WISH_SIGIL_CALCULATOR).toEqual({
      farmCollectionsPerDay: 4,
      farmSigilsPerCollection: { min: 200, max: 400 },
      daysPerWeek: 7,
    });
  });

  it('throws RangeError for an index outside the tiers or not a whole number', () => {
    for (const developmentIndex of [0, -5, 10_000_000, 1.5, NaN]) {
      expect(() => calculateWishSigils({ developmentIndex })).toThrow(RangeError);
    }
    expect(() => calculateWishSigils({ developmentIndex: 0 })).toThrow(
      'developmentIndex must be a whole number from 1 to 9999999',
    );
  });
});

import { developmentIndexRewards } from '@/modules/wish-shop';
import { WishSigilCalculation, WishSigilCalculatorInput } from '@/types';

export const WISH_SIGIL_CALCULATOR = {
  farmCollectionsPerDay: 4,
  farmSigilsPerCollection: { min: 200, max: 400 },
  daysPerWeek: 7,
} as const;

/**
 * Calculates the Wish Sigils that you earn each day and each week, as a minimum and a maximum. The
 * Development Index Daily Reward gives a fixed amount for the tier of your index. The Farm, when it
 * is unlocked, adds four collections a day of 200 to 400 Wish Sigils each. See
 * `docs/wish-sigils.md`.
 *
 * @param input `developmentIndex` is the Development Index of the chief. `farmUnlocked` defaults to
 * false.
 * @throws RangeError when `developmentIndex` is not a whole number inside the ranges of
 * `developmentIndexRewards()`.
 */
export function calculateWishSigils(input: WishSigilCalculatorInput): WishSigilCalculation {
  const { developmentIndex, farmUnlocked = false } = input;
  const tiers = developmentIndexRewards().get();
  const lowest = tiers[0].from;
  const highest = tiers[tiers.length - 1].to;
  const tier = developmentIndexRewards().atIndex(developmentIndex).first();
  if (!Number.isInteger(developmentIndex) || !tier) {
    throw new RangeError(`developmentIndex must be a whole number from ${lowest} to ${highest}`);
  }

  const { farmCollectionsPerDay, farmSigilsPerCollection, daysPerWeek } = WISH_SIGIL_CALCULATOR;
  const developmentIndexPerDay = tier.rewards.find((r) => r.itemId === 'wish-sigil')!.amount;
  const farmPerDay = farmUnlocked
    ? {
        min: farmCollectionsPerDay * farmSigilsPerCollection.min,
        max: farmCollectionsPerDay * farmSigilsPerCollection.max,
      }
    : { min: 0, max: 0 };
  const perDay = {
    min: developmentIndexPerDay + farmPerDay.min,
    max: developmentIndexPerDay + farmPerDay.max,
  };
  return {
    tierId: tier.id,
    developmentIndexPerDay,
    farmPerDay,
    perDay,
    perWeek: { min: perDay.min * daysPerWeek, max: perDay.max * daysPerWeek },
  };
}

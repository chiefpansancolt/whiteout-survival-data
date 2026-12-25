import { QueryBase } from '@/common/query-base';
import tierData from '@/data/chief/development-index-rewards.json';
import data from '@/data/chief/wish-shop.json';
import wishData from '@/data/chief/wishes.json';
import { DevelopmentIndexTier, Wish, WishShopSection } from '@/types';

const wishShopData: WishShopSection[] = data as WishShopSection[];

export class WishShopQuery extends QueryBase<WishShopSection> {
  constructor(data: WishShopSection[] = wishShopData) {
    super(data);
  }

  buildings(): WishShopQuery {
    return new WishShopQuery(this.data.filter((s) => s.buildingId !== undefined));
  }

  general(): WishShopQuery {
    return new WishShopQuery(this.data.filter((s) => s.buildingId === undefined));
  }
}

export function wishShop(source: WishShopSection[] = wishShopData): WishShopQuery {
  return new WishShopQuery(source);
}

const developmentIndexTierData: DevelopmentIndexTier[] = tierData as DevelopmentIndexTier[];

export class DevelopmentIndexRewardQuery extends QueryBase<DevelopmentIndexTier> {
  constructor(data: DevelopmentIndexTier[] = developmentIndexTierData) {
    super(data);
  }

  /** Keeps the tier whose range contains `index`. The result is empty when no tier does. */
  atIndex(index: number): DevelopmentIndexRewardQuery {
    return new DevelopmentIndexRewardQuery(
      this.data.filter((t) => index >= t.from && index <= t.to),
    );
  }
}

export function developmentIndexRewards(
  source: DevelopmentIndexTier[] = developmentIndexTierData,
): DevelopmentIndexRewardQuery {
  return new DevelopmentIndexRewardQuery(source);
}

const wishListData: Wish[] = wishData as Wish[];

export class WishQuery extends QueryBase<Wish> {
  constructor(data: Wish[] = wishListData) {
    super(data);
  }

  byBuilding(buildingId: string): WishQuery {
    return new WishQuery(this.data.filter((w) => w.goal.buildingId === buildingId));
  }
}

export function wishes(source: Wish[] = wishListData): WishQuery {
  return new WishQuery(source);
}

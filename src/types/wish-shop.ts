export type WishShopRefresh = 'never' | 'weekly';

export interface WishShopEntry {
  itemId: string;
  sigilCost: number;
  limit: number;
}

export interface WishShopSection {
  id: string;
  name: string;
  buildingId?: string;
  refresh: WishShopRefresh;
  entries: WishShopEntry[];
}

export interface DevelopmentIndexReward {
  itemId: string;
  amount: number;
}

export interface DevelopmentIndexTier {
  id: string;
  name: string;
  from: number;
  to: number;
  rewards: DevelopmentIndexReward[];
}

export interface WishReward {
  itemId: string;
  amount: number;
}

export type WishGoalType = 'upgrade' | 'build';

export interface WishGoal {
  type: WishGoalType;
  buildingId: string;
  count?: number;
  fireCrystalLevel?: number;
}

export interface WishUnlock {
  fireCrystalLevel: number;
  afterWishes?: { from: number; to: number; delayDays: number };
}

export interface Wish {
  id: string;
  name: string;
  number: number;
  wish: string;
  description: string;
  goal: WishGoal;
  unlocks: WishUnlock;
  rewards: WishReward[];
}

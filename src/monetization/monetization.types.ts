export type ShopSkuId =
  | 'starter_pack'
  | 'weekly_pass'
  | 'monthly_pass'
  | 'dew_5'
  | 'dew_35';

export type AdRewardType = 'ripen_one' | 'boost_15m' | 'free_shield' | 'market_bonus_20';

export interface CatalogSku {
  id: ShopSkuId;
  name: string;
  priceFen: number;
  priceYuan: number;
  oneTime?: boolean;
  dewGrant?: number;
  coinGrant?: number;
  shieldGrant?: number;
  passDays?: number;
  passKind?: 'weekly' | 'monthly';
}

export interface PlayerEntitlements {
  playerId: string;
  openId?: string;
  dewCount: number;
  coinsGranted: number;
  shieldsGranted: number;
  starterPackBought: boolean;
  weeklyPassUntil: number;
  monthlyPassUntil: number;
  adBoostUntil: number;
  adDaily: {
    dayKey: string;
    ripenCount: number;
    boostCount: number;
    shieldCount: number;
    marketBonusCount?: number;
  };
  updatedAt: number;
}

export interface OrderRecord {
  orderId: string;
  playerId: string;
  skuId: ShopSkuId;
  amountFen: number;
  status: 'PENDING' | 'PAID';
  createdAt: number;
  paidAt?: number;
}

export interface MonetizationDb {
  players: Record<string, PlayerEntitlements>;
  orders: Record<string, OrderRecord>;
}

export const CATALOG_SKUS: Record<ShopSkuId, CatalogSku> = {
  starter_pack: {
    id: 'starter_pack',
    name: '新手启程礼包',
    priceFen: 300,
    priceYuan: 3,
    oneTime: true,
    dewGrant: 15,
    shieldGrant: 1,
    coinGrant: 80,
  },
  weekly_pass: {
    id: 'weekly_pass',
    name: '丰收周卡（7天）',
    priceFen: 600,
    priceYuan: 6,
    passDays: 7,
    passKind: 'weekly',
    dewGrant: 2,
  },
  monthly_pass: {
    id: 'monthly_pass',
    name: '风语月卡（30天）',
    priceFen: 1800,
    priceYuan: 18,
    passDays: 30,
    passKind: 'monthly',
    dewGrant: 2,
  },
  dew_5: {
    id: 'dew_5',
    name: '催熟露 ×5 瓶',
    priceFen: 100,
    priceYuan: 1,
    dewGrant: 5,
  },
  dew_35: {
    id: 'dew_35',
    name: '催熟露 ×35 瓶',
    priceFen: 600,
    priceYuan: 6,
    dewGrant: 35,
  },
};

export const AD_DAILY_CAPS: Record<AdRewardType, number> = {
  ripen_one: 3,
  boost_15m: 3,
  free_shield: 1,
  market_bonus_20: 3,
};

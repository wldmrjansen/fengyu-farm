export type ShopSkuId = 'starter_pack' | 'weekly_pass' | 'monthly_pass' | 'dew_5' | 'dew_35';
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
export declare const CATALOG_SKUS: Record<ShopSkuId, CatalogSku>;
export declare const AD_DAILY_CAPS: Record<AdRewardType, number>;

import { JsonStoreService } from '../store/json-store.service';
import { type AdRewardType, type PlayerEntitlements, type ShopSkuId } from './monetization.types';
export declare class MonetizationService {
    private readonly store;
    constructor(store: JsonStoreService);
    private ensurePlayer;
    login(input: {
        code?: string;
        deviceId?: string;
    }): Promise<{
        ok: boolean;
        mode: string;
        playerId: string;
        entitlements: PlayerEntitlements;
    }>;
    getCatalog(): {
        ok: boolean;
        skus: import("./monetization.types").CatalogSku[];
        adDailyCaps: Record<AdRewardType, number>;
    };
    getEntitlements(playerId: string): {
        ok: boolean;
        entitlements: PlayerEntitlements;
        paidOrdersCount: number;
    };
    createOrder(playerId: string, skuId: ShopSkuId): {
        ok: boolean;
        message: string;
        orderId?: undefined;
        sku?: undefined;
        amountFen?: undefined;
        douyinOrderInfo?: undefined;
    } | {
        ok: boolean;
        orderId: string;
        sku: import("./monetization.types").CatalogSku;
        amountFen: number;
        douyinOrderInfo: {
            order_id: string;
            order_token: string;
        };
        message?: undefined;
    };
    verifyOrder(playerId: string, orderId: string): {
        ok: boolean;
        message: string;
        alreadyFulfilled?: undefined;
        orderId?: undefined;
        entitlements?: undefined;
    } | {
        ok: boolean;
        alreadyFulfilled: boolean;
        orderId: string;
        message: string;
        entitlements: PlayerEntitlements;
    };
    claimAdReward(playerId: string, rewardType: AdRewardType): {
        ok: boolean;
        message: string;
        entitlements?: undefined;
        rewardType?: undefined;
    } | {
        ok: boolean;
        message: string;
        entitlements: PlayerEntitlements;
        rewardType?: undefined;
    } | {
        ok: boolean;
        rewardType: AdRewardType;
        message: string;
        entitlements: PlayerEntitlements;
    };
}

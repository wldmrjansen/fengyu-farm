import { MonetizationService } from './monetization.service';
import type { AdRewardType, ShopSkuId } from './monetization.types';
export declare class MonetizationController {
    private readonly service;
    constructor(service: MonetizationService);
    login(body: {
        code?: string;
        deviceId?: string;
    }): Promise<{
        ok: boolean;
        mode: string;
        playerId: string;
        entitlements: import("./monetization.types").PlayerEntitlements;
    }>;
    catalog(): {
        ok: boolean;
        skus: import("./monetization.types").CatalogSku[];
        adDailyCaps: Record<AdRewardType, number>;
    };
    entitlements(playerId?: string): {
        ok: boolean;
        entitlements: import("./monetization.types").PlayerEntitlements;
        paidOrdersCount: number;
    };
    createOrder(body: {
        playerId?: string;
        skuId: ShopSkuId;
    }): {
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
    verifyOrder(body: {
        playerId?: string;
        orderId: string;
    }): {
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
        entitlements: import("./monetization.types").PlayerEntitlements;
    };
    adReward(body: {
        playerId?: string;
        rewardType: AdRewardType;
    }): {
        ok: boolean;
        message: string;
        entitlements?: undefined;
        rewardType?: undefined;
    } | {
        ok: boolean;
        message: string;
        entitlements: import("./monetization.types").PlayerEntitlements;
        rewardType?: undefined;
    } | {
        ok: boolean;
        rewardType: AdRewardType;
        message: string;
        entitlements: import("./monetization.types").PlayerEntitlements;
    };
}

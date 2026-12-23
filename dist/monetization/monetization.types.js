"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AD_DAILY_CAPS = exports.CATALOG_SKUS = void 0;
exports.CATALOG_SKUS = {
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
exports.AD_DAILY_CAPS = {
    ripen_one: 3,
    boost_15m: 3,
    free_shield: 1,
    market_bonus_20: 3,
};
//# sourceMappingURL=monetization.types.js.map
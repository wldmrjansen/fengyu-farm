"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonetizationService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("node:crypto"));
const json_store_service_1 = require("../store/json-store.service");
const monetization_types_1 = require("./monetization.types");
function shanghaiDayKey(now = Date.now()) {
    const shifted = new Date(now + 8 * 60 * 60 * 1000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const d = String(shifted.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}
let MonetizationService = class MonetizationService {
    store;
    constructor(store) {
        this.store = store;
    }
    ensurePlayer(playerId, openId) {
        const db = this.store.read();
        const today = shanghaiDayKey();
        let p = db.players[playerId];
        if (!p) {
            p = {
                playerId,
                openId,
                dewCount: 2,
                coinsGranted: 0,
                shieldsGranted: 0,
                starterPackBought: false,
                weeklyPassUntil: 0,
                monthlyPassUntil: 0,
                adBoostUntil: 0,
                adDaily: { dayKey: today, ripenCount: 0, boostCount: 0, shieldCount: 0 },
                updatedAt: Date.now(),
            };
            db.players[playerId] = p;
            this.store.write(db);
            return p;
        }
        if (p.adDaily.dayKey !== today) {
            p.adDaily = { dayKey: today, ripenCount: 0, boostCount: 0, shieldCount: 0 };
            p.updatedAt = Date.now();
            this.store.write(db);
        }
        return p;
    }
    async login(input) {
        const appId = process.env.DOUYIN_APP_ID;
        const appSecret = process.env.DOUYIN_APP_SECRET;
        if (input.code && appId && appSecret && !appId.includes('replace_with')) {
            try {
                const resp = await fetch('https://developer.toutiao.com/api/apps/v2/jscode2session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        appid: appId,
                        secret: appSecret,
                        code: input.code,
                    }),
                });
                const data = (await resp.json());
                const openId = data?.data?.openid;
                if (openId) {
                    const playerId = 'dy_' + openId;
                    const entitlements = this.ensurePlayer(playerId, openId);
                    return { ok: true, mode: 'douyin', playerId, entitlements };
                }
            }
            catch {
            }
        }
        const cleanDev = (input.deviceId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'guest';
        const playerId = cleanDev.startsWith('player_') ? cleanDev : `player_${cleanDev}`;
        const entitlements = this.ensurePlayer(playerId);
        return { ok: true, mode: 'dev', playerId, entitlements };
    }
    getCatalog() {
        return {
            ok: true,
            skus: Object.values(monetization_types_1.CATALOG_SKUS),
            adDailyCaps: monetization_types_1.AD_DAILY_CAPS,
        };
    }
    getEntitlements(playerId) {
        const p = this.ensurePlayer(playerId);
        const db = this.store.read();
        const paidOrders = Object.values(db.orders).filter((o) => o.playerId === playerId && o.status === 'PAID');
        return {
            ok: true,
            entitlements: p,
            paidOrdersCount: paidOrders.length,
        };
    }
    createOrder(playerId, skuId) {
        const sku = monetization_types_1.CATALOG_SKUS[skuId];
        if (!sku) {
            return { ok: false, message: '未知商品' };
        }
        const player = this.ensurePlayer(playerId);
        if (sku.oneTime && player.starterPackBought) {
            return { ok: false, message: '新手启程礼包每人限购一次' };
        }
        const orderId = 'ord_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
        const order = {
            orderId,
            playerId,
            skuId,
            amountFen: sku.priceFen,
            status: 'PENDING',
            createdAt: Date.now(),
        };
        const db = this.store.read();
        db.orders[orderId] = order;
        this.store.write(db);
        return {
            ok: true,
            orderId,
            sku,
            amountFen: sku.priceFen,
            douyinOrderInfo: {
                order_id: orderId,
                order_token: 'placeholder_douyin_order_token',
            },
        };
    }
    verifyOrder(playerId, orderId) {
        const db = this.store.read();
        const order = db.orders[orderId];
        if (!order || order.playerId !== playerId) {
            return { ok: false, message: '订单不存在或不属于当前玩家' };
        }
        const player = this.ensurePlayer(playerId);
        if (order.status === 'PAID') {
            return {
                ok: true,
                alreadyFulfilled: true,
                orderId,
                message: '订单已完成核销（幂等返回）',
                entitlements: player,
            };
        }
        const sku = monetization_types_1.CATALOG_SKUS[order.skuId];
        if (sku.oneTime && player.starterPackBought) {
            return { ok: false, message: '新手启程礼包每人限购一次' };
        }
        const now = Date.now();
        const DAY = 24 * 60 * 60 * 1000;
        if (sku.dewGrant)
            player.dewCount += sku.dewGrant;
        if (sku.coinGrant)
            player.coinsGranted += sku.coinGrant;
        if (sku.shieldGrant)
            player.shieldsGranted += sku.shieldGrant;
        if (sku.oneTime)
            player.starterPackBought = true;
        if (sku.passKind === 'weekly' && sku.passDays) {
            player.weeklyPassUntil = Math.max(now, player.weeklyPassUntil) + sku.passDays * DAY;
        }
        if (sku.passKind === 'monthly' && sku.passDays) {
            player.monthlyPassUntil = Math.max(now, player.monthlyPassUntil) + sku.passDays * DAY;
        }
        order.status = 'PAID';
        order.paidAt = now;
        player.updatedAt = now;
        db.players[playerId] = player;
        db.orders[orderId] = order;
        this.store.write(db);
        return {
            ok: true,
            alreadyFulfilled: false,
            orderId,
            message: `核销成功：${sku.name}已到账`,
            entitlements: player,
        };
    }
    claimAdReward(playerId, rewardType) {
        const cap = monetization_types_1.AD_DAILY_CAPS[rewardType];
        if (!cap) {
            return { ok: false, message: '未知激励视频奖励类型' };
        }
        const db = this.store.read();
        const player = this.ensurePlayer(playerId);
        const now = Date.now();
        if (rewardType === 'ripen_one') {
            if (player.adDaily.ripenCount >= cap) {
                return { ok: false, message: `今日看视频催熟已达上限（${cap}/${cap}）`, entitlements: player };
            }
            player.adDaily.ripenCount += 1;
        }
        else if (rewardType === 'boost_15m') {
            if (player.adDaily.boostCount >= cap) {
                return { ok: false, message: `今日风语加速已达上限（${cap}/${cap}）`, entitlements: player };
            }
            player.adDaily.boostCount += 1;
            player.adBoostUntil = Math.max(now, player.adBoostUntil) + 15 * 60 * 1000;
        }
        else if (rewardType === 'free_shield') {
            if (player.adDaily.shieldCount >= cap) {
                return { ok: false, message: `今日免费防盗护盾已达上限（${cap}/${cap}）`, entitlements: player };
            }
            player.adDaily.shieldCount += 1;
            player.shieldsGranted += 1;
        }
        else if (rewardType === 'market_bonus_20') {
            const used = player.adDaily.marketBonusCount || 0;
            if (used >= cap) {
                return { ok: false, message: `今日市集卖出加成已达上限（${cap}/${cap}）`, entitlements: player };
            }
            player.adDaily.marketBonusCount = used + 1;
        }
        player.updatedAt = now;
        db.players[playerId] = player;
        this.store.write(db);
        return {
            ok: true,
            rewardType,
            message: '激励视频奖励发放成功',
            entitlements: player,
        };
    }
};
exports.MonetizationService = MonetizationService;
exports.MonetizationService = MonetizationService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [json_store_service_1.JsonStoreService])
], MonetizationService);
//# sourceMappingURL=monetization.service.js.map
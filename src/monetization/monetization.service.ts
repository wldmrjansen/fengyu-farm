import { Injectable } from '@nestjs/common';
import * as crypto from 'node:crypto';
import { JsonStoreService } from '../store/json-store.service';
import {
  AD_DAILY_CAPS,
  CATALOG_SKUS,
  type AdRewardType,
  type OrderRecord,
  type PlayerEntitlements,
  type ShopSkuId,
} from './monetization.types';

function shanghaiDayKey(now = Date.now()): string {
  const shifted = new Date(now + 8 * 60 * 60 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Injectable()
export class MonetizationService {
  constructor(private readonly store: JsonStoreService) {}

  private ensurePlayer(playerId: string, openId?: string): PlayerEntitlements {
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

  async login(input: { code?: string; deviceId?: string }) {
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
        const data = (await resp.json()) as { data?: { openid?: string } };
        const openId = data?.data?.openid;
        if (openId) {
          const playerId = 'dy_' + openId;
          const entitlements = this.ensurePlayer(playerId, openId);
          return { ok: true, mode: 'douyin', playerId, entitlements };
        }
      } catch {
        // fall through to dev login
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
      skus: Object.values(CATALOG_SKUS),
      adDailyCaps: AD_DAILY_CAPS,
    };
  }

  getEntitlements(playerId: string) {
    const p = this.ensurePlayer(playerId);
    const db = this.store.read();
    const paidOrders = Object.values(db.orders).filter((o) => o.playerId === playerId && o.status === 'PAID');
    return {
      ok: true,
      entitlements: p,
      paidOrdersCount: paidOrders.length,
    };
  }

  createOrder(playerId: string, skuId: ShopSkuId) {
    const sku = CATALOG_SKUS[skuId];
    if (!sku) {
      return { ok: false, message: '未知商品' };
    }
    const player = this.ensurePlayer(playerId);
    if (sku.oneTime && player.starterPackBought) {
      return { ok: false, message: '新手启程礼包每人限购一次' };
    }
    const orderId = 'ord_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');
    const order: OrderRecord = {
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
      // 生产环境在此对接抖音担保支付/通用交易系统下单，返回真实 order_id 与 order_token
      douyinOrderInfo: {
        order_id: orderId,
        order_token: 'placeholder_douyin_order_token',
      },
    };
  }

  verifyOrder(playerId: string, orderId: string) {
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

    const sku = CATALOG_SKUS[order.skuId];
    if (sku.oneTime && player.starterPackBought) {
      return { ok: false, message: '新手启程礼包每人限购一次' };
    }

    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;
    if (sku.dewGrant) player.dewCount += sku.dewGrant;
    if (sku.coinGrant) player.coinsGranted += sku.coinGrant;
    if (sku.shieldGrant) player.shieldsGranted += sku.shieldGrant;
    if (sku.oneTime) player.starterPackBought = true;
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

  claimAdReward(playerId: string, rewardType: AdRewardType) {
    const cap = AD_DAILY_CAPS[rewardType];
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
    } else if (rewardType === 'boost_15m') {
      if (player.adDaily.boostCount >= cap) {
        return { ok: false, message: `今日风语加速已达上限（${cap}/${cap}）`, entitlements: player };
      }
      player.adDaily.boostCount += 1;
      player.adBoostUntil = Math.max(now, player.adBoostUntil) + 15 * 60 * 1000;
    } else if (rewardType === 'free_shield') {
      if (player.adDaily.shieldCount >= cap) {
        return { ok: false, message: `今日免费防盗护盾已达上限（${cap}/${cap}）`, entitlements: player };
      }
      player.adDaily.shieldCount += 1;
      player.shieldsGranted += 1;
    } else if (rewardType === 'market_bonus_20') {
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
}

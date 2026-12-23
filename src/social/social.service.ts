import { Injectable } from '@nestjs/common';
import { SocialStoreService } from '../store/social-store.service';
import type { FarmRarity, InviteAccount, InviteRelation, SocialActivityEvent, SocialActivityType, SocialCard, SocialDb, SocialPlayer, SocialPlot } from './social.types';
import {
  MYSTIC_PROTECT_MESSAGE,
  isMysticProtectedPlot,
  isPlotRipe,
  plotUnits,
  serializeVisitPlots,
  type VisitPlotInput,
} from './mystic-guard';
import {
  INVITEE_GIFT,
  INVITE_CROPS,
  INVITE_MILESTONES,
  INVITE_PER_REWARD,
  INVITE_PER_REWARD_CAP,
  INVITE_QUALIFY_HARVESTS,
} from './invite-rules';

const DEFAULT_SOCIAL_NAME = '风语农夫的小农场';
const RARITIES: FarmRarity[] = ['common', 'rare', 'epic', 'legend'];
const STARS: Record<FarmRarity, number> = { common: 1, rare: 2, epic: 3, legend: 4 };
const BANNED = ['傻逼', '傻b', '妈的', '操你', '去死', '滚蛋', 'fuck', 'shit', '官方', '客服', '管理员', '系统', '赌博', '色情', '毒品'];
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/** 每位玩家最多保留的互动动态条数 */
const ACTIVITY_CAP = 30;
/** 每日偷菜上限：与前端 src/lib/farm-game.ts 的 stealFromNeighbor（s.daily.stealCount >= 5）保持一致 */
export const DAILY_STEAL_LIMIT = 5;

/** 北京时间（UTC+8）日期键 YYYY-MM-DD */
export function shanghaiDayKey(now = Date.now()): string {
  return new Date(now + 8 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function dailyStealCountOf(p: SocialPlayer, now = Date.now()): number {
  return p.dailyStealDay === shanghaiDayKey(now) ? Math.max(0, Math.floor(p.dailyStealCount ?? 0)) : 0;
}

const MYSTIC_BADGE_IDS = ['s1_double_star', 'perfect_mystic_artisan', 'moondew_collector', 'cloudpeach_collector'];
const CROP_NAMES: Record<string, string> = {
  wheat: '小麦', rice: '水稻', carrot: '胡萝卜', potato: '土豆', onion: '洋葱',
  cabbage: '白菜', pea: '豌豆', tomato: '番茄', chili: '辣椒', eggplant: '茄子',
  strawberry: '草莓', corn: '玉米', sunflower: '向日葵', pumpkin: '南瓜', blueberry: '蓝莓',
  mushroom: '蘑菇', grape: '葡萄', apple: '苹果', watermelon: '西瓜', pineapple: '菠萝',
  moondew: '星露月果', cloudpeach: '天空云桃',
};

function cropNameOf(cropId: unknown): string {
  return typeof cropId === 'string' && CROP_NAMES[cropId] ? CROP_NAMES[cropId] : '作物';
}

function cleanBadges(raw: unknown): string[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.filter((x): x is string => typeof x === 'string' && MYSTIC_BADGE_IDS.includes(x)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4);
}

/** 示范玩家：3 个可测试邀请码 + 1 条待处理的示例好友申请，方便联调 */
const BOTS: Array<Partial<SocialPlayer> & { playerId: string; inviteCode: string; socialName: string }> = [
  { playerId: 'bot_momo', inviteCode: 'FY-MOMO01', socialName: '沫沫的小农场', farmName: '铃兰山丘', farmRarity: 'rare', defense: 24, ripePlots: 3, stealablePlots: 2 },
  { playerId: 'bot_xing', inviteCode: 'FY-XING02', socialName: '星野的小农场', farmName: '星梦花庭', farmRarity: 'legend', defense: 60, ripePlots: 2, stealablePlots: 2 },
  { playerId: 'bot_yun', inviteCode: 'FY-YUN03', socialName: '云影的小农场', farmName: '云影牧场', farmRarity: 'rare', defense: 18, ripePlots: 4, stealablePlots: 3 },
  { playerId: 'bot_wanfeng', inviteCode: 'FY-WANF04', socialName: '晚风的小农场', farmName: '流萤花海', farmRarity: 'epic', defense: 36, ripePlots: 1, stealablePlots: 1 },
];

export interface ProfileInput {
  playerId?: string;
  socialName?: string;
  inviteCode?: string;
  farmName?: string;
  farmRarity?: string;
  defense?: number;
  ripePlots?: number;
  stealablePlots?: number;
  /** 自家地块快照（可选） */
  plots?: unknown;
  /** 已获得的神秘果名片徽章 ID（可选） */
  mysticBadges?: unknown;
}

export interface StealInput {
  playerId?: string;
  targetPlayerId?: string;
  plotIndex?: number;
  /** 偷取方看到的目标地块（目标未上报地块快照时作为兜底校验） */
  plot?: VisitPlotInput;
  cropId?: unknown;
  rarity?: unknown;
}

function finite(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function cleanPlots(raw: unknown): SocialPlot[] | null {
  if (!Array.isArray(raw)) return null;
  return raw.slice(0, 64).map((x, i) => {
    const p = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};
    const out: SocialPlot = {
      index: i,
      cropId: typeof p.cropId === 'string' ? p.cropId.slice(0, 32) : '',
      rarity: typeof p.rarity === 'string' ? p.rarity.slice(0, 16) : '',
      ripe: p.ripe === true,
      stolenQty: 0,
    };
    const readyAt = finite(p.readyAt);
    if (readyAt !== null && readyAt > 0) out.readyAt = Math.floor(readyAt);
    const plantedAt = finite(p.plantedAt);
    if (plantedAt !== null && plantedAt > 0) out.plantedAt = Math.floor(plantedAt);
    const score = finite(p.score);
    if (score !== null) out.score = Math.max(0, Math.min(10, Math.floor(score)));
    const y = finite(p.yieldQty);
    if (y !== null) out.yieldQty = Math.max(1, Math.min(8, Math.floor(y)));
    // 客户端上报的 stolenQty 一律忽略：已被偷份数只由服务端维护
    return out;
  });
}

/** 同一茬作物（同作物、同一种植时刻）再次上报时，保留服务端记录的已被偷份数 */
function mergePlots(prev: SocialPlot[] | undefined, next: SocialPlot[]): SocialPlot[] {
  if (!Array.isArray(prev)) return next;
  return next.map((n, i) => {
    const o = prev[i];
    if (o && n.cropId && o.cropId === n.cropId && (o.plantedAt ?? null) === (n.plantedAt ?? null)) {
      return { ...n, stolenQty: Math.max(0, Math.floor(o.stolenQty ?? 0)) };
    }
    return n;
  });
}

function cleanName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const name = raw.replace(/[\s\u3000]+/g, '');
  const len = Array.from(name).length;
  if (len < 2 || len > 14) return null;
  const lower = name.toLowerCase();
  if (BANNED.some((w) => lower.includes(w))) return null;
  if (/[<>{}\\/]/.test(name)) return null;
  return name;
}

function normCode(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/\s+/g, '').toUpperCase() : '';
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.floor(v)) : fallback;
}

@Injectable()
export class SocialService {
  constructor(private readonly store: SocialStoreService) {}

  private db(): SocialDb {
    const db = this.store.read();
    let changed = false;
    if (!Array.isArray(db.invites)) {
      db.invites = [];
      changed = true;
    }
    if (!db.inviteAccounts || typeof db.inviteAccounts !== 'object') {
      db.inviteAccounts = {};
      changed = true;
    }
    if (!db.activities || typeof db.activities !== 'object') {
      db.activities = {};
      changed = true;
    }
    for (const b of BOTS) {
      if (!db.players[b.playerId]) {
        db.players[b.playerId] = {
          playerId: b.playerId,
          socialName: b.socialName,
          inviteCode: b.inviteCode,
          farmName: b.farmName || '微风麦丘',
          farmRarity: b.farmRarity || 'common',
          defense: b.defense || 10,
          ripePlots: b.ripePlots || 0,
          stealablePlots: b.stealablePlots || 0,
          friends: [],
          incoming: [],
          outgoing: [],
          isBot: true,
          updatedAt: Date.now(),
        };
        changed = true;
      }
    }
    if (changed) this.store.write(db);
    return db;
  }

  private newCode(db: SocialDb): string {
    for (let guard = 0; guard < 1000; guard++) {
      let body = '';
      for (let i = 0; i < 6; i++) body += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
      const code = 'FY-' + body;
      if (!Object.values(db.players).some((p) => p.inviteCode === code)) return code;
    }
    return 'FY-' + Date.now().toString(36).toUpperCase().slice(-6);
  }

  private ensurePlayer(db: SocialDb, playerId: string, preferredCode?: string): SocialPlayer {
    let p = db.players[playerId];
    if (!p) {
      const wanted = normCode(preferredCode);
      const codeFree = /^FY-[A-Z0-9]{5,6}$/.test(wanted) && !Object.values(db.players).some((x) => x.inviteCode === wanted);
      p = {
        playerId,
        socialName: DEFAULT_SOCIAL_NAME,
        inviteCode: codeFree ? wanted : this.newCode(db),
        farmName: '微风麦丘',
        farmRarity: 'common',
        defense: 15,
        ripePlots: 0,
        stealablePlots: 0,
        friends: [],
        incoming: [],
        outgoing: [],
        updatedAt: Date.now(),
      };
      db.players[playerId] = p;
      // 新玩家收到 1 条示例好友申请（晚风的小农场）
      const bot = db.players['bot_wanfeng'];
      if (bot && !p.incoming.includes(bot.playerId)) {
        p.incoming.push(bot.playerId);
        if (!bot.outgoing.includes(playerId)) bot.outgoing.push(playerId);
      }
    }
    return p;
  }

  private card(p: SocialPlayer): SocialCard {
    const rarity = RARITIES.includes(p.farmRarity) ? p.farmRarity : 'common';
    return {
      playerId: p.playerId,
      socialName: p.socialName,
      inviteCode: p.inviteCode,
      farmName: p.farmName,
      farmRarity: rarity,
      stars: STARS[rarity],
      defense: p.defense,
      ripePlots: p.ripePlots,
      stealablePlots: p.stealablePlots,
      canSteal: p.stealablePlots > 0,
      mysticBadges: cleanBadges(p.mysticBadges) || [],
    };
  }

  /** 登录后确保玩家记录存在（抖音 / 开发登录调用） */
  ensurePlayerRecord(playerId: string): void {
    const db = this.db();
    this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
  }

  private ownerPlots(p: SocialPlayer) {
    return (Array.isArray(p.plots) ? p.plots : []).map((x, i) => ({
      index: typeof x.index === 'number' ? x.index : i,
      cropId: x.cropId,
      rarity: x.rarity,
      ripe: isPlotRipe(x),
      plantedAt: x.plantedAt ?? null,
      readyAt: x.readyAt ?? null,
      yieldQty: plotUnits(x).total,
      stolenQty: Math.max(0, Math.floor(x.stolenQty ?? 0)),
    }));
  }

  /** 主人拉取服务端保存的自家地块（含权威已被偷份数） */
  getMyPlots(playerId?: string) {
    const db = this.db();
    const p = this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
    return { ok: true, playerId: p.playerId, synced: Array.isArray(p.plots), plots: this.ownerPlots(p) };
  }

  private pid(id?: string): string {
    return typeof id === 'string' && id.trim() ? id.trim().slice(0, 64) : 'player_guest';
  }

  /** 拜访好友农场：返回对方服务端保存的地块快照（神秘守护地块 canSteal = false） */
  visitFarm(playerId: string | undefined, targetPlayerId: string | undefined) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
    const target = db.players[this.pid(targetPlayerId)];
    if (!target) return { ok: false, message: '对方农场不存在' };
    if (target.playerId !== me.playerId && !me.friends.includes(target.playerId)) {
      return { ok: false, message: '只能拜访好友的农场' };
    }
    const synced = Array.isArray(target.plots);
    const plots = serializeVisitPlots(target.plots || []);
    return {
      ok: true,
      card: this.card(target),
      synced,
      plots,
      stealablePlots: synced ? plots.filter((x) => x.canSteal).length : target.stealablePlots,
    };
  }

  /**
   * 偷菜（服务端权威）：只依据目标玩家在服务端保存的地块快照判定，
   * 完全忽略偷取方上报的 cropId / rarity / plot，防止伪造绕过「神秘守护」。
   */
  stealPlot(input: StealInput) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(input.playerId));
    const dailyInfo = () => ({ dailyStealCount: dailyStealCountOf(me), dailyStealLimit: DAILY_STEAL_LIMIT });
    const target = db.players[this.pid(input.targetPlayerId)];
    if (!target) {
      this.store.write(db);
      return { ok: false, message: '对方农场不存在', ...dailyInfo() };
    }
    if (!me.friends.includes(target.playerId)) {
      this.store.write(db);
      return { ok: false, message: '只能偷好友的作物', ...dailyInfo() };
    }
    if (!Array.isArray(target.plots)) {
      this.store.write(db);
      return { ok: false, notSynced: true, canSteal: false, message: '对方农场尚未同步，暂时不能偷取', ...dailyInfo() };
    }
    if (dailyStealCountOf(me) >= DAILY_STEAL_LIMIT) {
      this.store.write(db);
      return { ok: false, dailyLimitReached: true, canSteal: false, message: '今日偷取次数已满（每天最多 ' + DAILY_STEAL_LIMIT + ' 次），明天再来吧', ...dailyInfo() };
    }
    const idx = typeof input.plotIndex === 'number' && Number.isFinite(input.plotIndex) ? Math.floor(input.plotIndex) : -1;
    const stored = idx >= 0 && idx < target.plots.length ? target.plots[idx] : undefined;
    if (!stored || !stored.cropId) {
      this.store.write(db);
      return { ok: false, canSteal: false, message: '没有可偷的成熟作物', ...dailyInfo() };
    }
    if (isMysticProtectedPlot(stored)) {
      this.pushActivity(db, target.playerId, {
        type: 'mystic_blocked',
        actorId: me.playerId,
        actorName: me.socialName,
        cropId: stored.cropId,
        cropName: cropNameOf(stored.cropId),
        message: '「' + me.socialName + '」想偷你的' + cropNameOf(stored.cropId) + '，被「神秘守护」挡下了',
      });
      this.store.write(db);
      return { ok: false, mysticProtected: true, canSteal: false, message: MYSTIC_PROTECT_MESSAGE, ...dailyInfo() };
    }
    if (!isPlotRipe(stored)) {
      this.store.write(db);
      return { ok: false, canSteal: false, message: '没有可偷的成熟作物', ...dailyInfo() };
    }
    const { remaining } = plotUnits(stored);
    if (remaining <= 1) {
      this.store.write(db);
      return { ok: false, canSteal: false, message: '这块地只剩最后 1 份，给主人留着吧', ...dailyInfo() };
    }
    stored.stolenQty = Math.max(0, Math.floor(stored.stolenQty ?? 0)) + 1;
    me.dailyStealDay = shanghaiDayKey();
    me.dailyStealCount = dailyStealCountOf(me) + 1;
    stored.ripe = true;
    this.pushActivity(db, target.playerId, {
      type: 'steal',
      actorId: me.playerId,
      actorName: me.socialName,
      cropId: stored.cropId,
      cropName: cropNameOf(stored.cropId),
      qty: 1,
      message: '「' + me.socialName + '」偷走了你的 1 份' + cropNameOf(stored.cropId),
    });
    this.store.write(db);
    const after = plotUnits(stored);
    return {
      ok: true,
      canSteal: after.remaining > 1,
      plotIndex: idx,
      crop: { cropId: stored.cropId, rarity: stored.rarity, score: stored.score ?? 0 },
      unitsRemaining: after.remaining,
      message: '偷取成功',
      ...dailyInfo(),
    };
  }

  // ---------- 好友互动动态 ----------

  private pushActivity(
    db: SocialDb,
    ownerId: string,
    ev: { type: SocialActivityType; actorId: string; actorName: string; cropId?: string; cropName?: string; qty?: number; message: string },
  ): SocialActivityEvent {
    if (!db.activities) db.activities = {};
    const list = Array.isArray(db.activities[ownerId]) ? db.activities[ownerId] : [];
    const now = Date.now();
    const event: SocialActivityEvent = {
      id: 'act_' + now.toString(36) + '_' + Math.random().toString(36).slice(2, 8),
      ...ev,
      createdAt: now,
      read: false,
    };
    // 同一好友 1 分钟内重复的神秘守护拦截只记 1 条，避免刷屏
    if (ev.type === 'mystic_blocked') {
      const dup = list.find((x) => x.type === 'mystic_blocked' && x.actorId === ev.actorId && x.cropId === ev.cropId && now - x.createdAt < 60000);
      if (dup) return dup;
    }
    list.push(event);
    db.activities[ownerId] = list.slice(-ACTIVITY_CAP);
    return event;
  }

  private activityList(db: SocialDb, ownerId: string): SocialActivityEvent[] {
    const list = db.activities && Array.isArray(db.activities[ownerId]) ? db.activities[ownerId] : [];
    return [...list].sort((a, b) => b.createdAt - a.createdAt).slice(0, ACTIVITY_CAP);
  }

  /** 好友浇水 / 送祝福：记录到对方的互动动态 */
  interact(input: { playerId?: string; targetPlayerId?: string; action?: unknown; phrase?: unknown }) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(input.playerId));
    const target = db.players[this.pid(input.targetPlayerId)];
    const fail = (message: string) => {
      this.store.write(db);
      return { ok: false, message };
    };
    if (!target) return fail('对方农场不存在');
    if (target.playerId === me.playerId) return fail('不能给自己浇水或送祝福');
    if (!me.friends.includes(target.playerId)) return fail('只能和好友互动');
    const action = input.action === 'water' || input.action === 'bless' ? input.action : null;
    if (!action) return fail('未知的互动类型');
    let message = action === 'water' ? '「' + me.socialName + '」来给你的田地浇了水' : '「' + me.socialName + '」给你送来了一份祝福';
    if (action === 'bless' && typeof input.phrase === 'string' && input.phrase.trim()) {
      const phrase = input.phrase.replace(/[<>{}\\]/g, '').trim().slice(0, 30);
      if (phrase) message += '：' + phrase;
    }
    const event = this.pushActivity(db, target.playerId, { type: action, actorId: me.playerId, actorName: me.socialName, message });
    this.store.write(db);
    return { ok: true, event, message: action === 'water' ? '已帮 ' + target.socialName + ' 浇水' : '已向 ' + target.socialName + ' 送出祝福' };
  }

  getActivity(playerId?: string) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
    const events = this.activityList(db, me.playerId);
    return { ok: true, events, unread: events.filter((e) => e.read !== true).length };
  }

  markActivityRead(playerId: string | undefined, ids?: unknown) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const list = db.activities && Array.isArray(db.activities[me.playerId]) ? db.activities[me.playerId] : [];
    const only = Array.isArray(ids) ? new Set(ids.filter((x) => typeof x === 'string')) : null;
    for (const e of list) {
      if (!only || only.has(e.id)) e.read = true;
    }
    this.store.write(db);
    const events = this.activityList(db, me.playerId);
    return { ok: true, events, unread: events.filter((e) => e.read !== true).length };
  }

  getProfile(playerId?: string) {
    const db = this.db();
    const p = this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
    return { ok: true, profile: this.card(p) };
  }

  updateProfile(input: ProfileInput) {
    const db = this.db();
    const p = this.ensurePlayer(db, this.pid(input.playerId), input.inviteCode);
    if (input.socialName !== undefined) {
      const name = cleanName(input.socialName);
      if (!name) return { ok: false, message: '社交展示名需 2–14 个字，且不能含违禁词', profile: this.card(p) };
      p.socialName = name;
    }
    if (typeof input.farmName === 'string' && input.farmName.trim()) p.farmName = input.farmName.trim().slice(0, 20);
    if (typeof input.farmRarity === 'string' && RARITIES.includes(input.farmRarity as FarmRarity)) p.farmRarity = input.farmRarity as FarmRarity;
    if (input.defense !== undefined) p.defense = num(input.defense, p.defense);
    if (input.ripePlots !== undefined) p.ripePlots = num(input.ripePlots, p.ripePlots);
    if (input.stealablePlots !== undefined) p.stealablePlots = num(input.stealablePlots, p.stealablePlots);
    const plots = cleanPlots(input.plots);
    if (plots) p.plots = mergePlots(p.plots, plots);
    const badges = cleanBadges(input.mysticBadges);
    if (badges) p.mysticBadges = badges;
    p.updatedAt = Date.now();
    this.store.write(db);
    return { ok: true, profile: this.card(p), plots: this.ownerPlots(p), plotsSynced: Array.isArray(p.plots) };
  }

  listFriends(playerId?: string) {
    const db = this.db();
    const p = this.ensurePlayer(db, this.pid(playerId));
    this.store.write(db);
    const pick = (ids: string[]) => ids.map((id) => db.players[id]).filter(Boolean).map((x) => this.card(x));
    return {
      ok: true,
      profile: this.card(p),
      friends: pick(p.friends),
      incoming: pick(p.incoming),
      outgoing: pick(p.outgoing),
    };
  }

  private findByCode(db: SocialDb, code: string): SocialPlayer | undefined {
    return Object.values(db.players).find((x) => x.inviteCode === code);
  }

  requestFriend(playerId: string | undefined, inviteCode: unknown) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const code = normCode(inviteCode);
    if (!/^FY-[A-Z0-9]{5,6}$/.test(code)) return { ok: false, message: '邀请码格式不对，应为 FY- 加 5–6 位字母数字' };
    const target = this.findByCode(db, code);
    if (!target) return { ok: false, message: '没有找到这个邀请码对应的农场' };
    if (target.playerId === me.playerId) return { ok: false, message: '不能添加自己为好友' };
    if (me.friends.includes(target.playerId)) return { ok: false, message: '你们已经是好友啦' };
    if (me.outgoing.includes(target.playerId)) return { ok: false, message: '已经发送过申请，等对方同意吧' };
    if (me.incoming.includes(target.playerId)) {
      // 对方已申请过我：直接互相成为好友
      this.link(me, target);
      this.store.write(db);
      return { ok: true, status: 'accepted', message: '对方也申请过你，已直接成为好友', friend: this.card(target) };
    }
    me.outgoing.push(target.playerId);
    if (!target.incoming.includes(me.playerId)) target.incoming.push(me.playerId);
    // 示范玩家会自动同意，方便体验
    if (target.isBot) {
      this.link(me, target);
      this.store.write(db);
      return { ok: true, status: 'accepted', message: target.socialName + ' 同意了你的好友申请', friend: this.card(target) };
    }
    this.store.write(db);
    return { ok: true, status: 'pending', message: '好友申请已发送给 ' + target.socialName, friend: this.card(target) };
  }

  private link(a: SocialPlayer, b: SocialPlayer) {
    if (!a.friends.includes(b.playerId)) a.friends.push(b.playerId);
    if (!b.friends.includes(a.playerId)) b.friends.push(a.playerId);
    a.incoming = a.incoming.filter((x) => x !== b.playerId);
    a.outgoing = a.outgoing.filter((x) => x !== b.playerId);
    b.incoming = b.incoming.filter((x) => x !== a.playerId);
    b.outgoing = b.outgoing.filter((x) => x !== a.playerId);
  }

  private resolveOther(db: SocialDb, fromPlayerId?: string, inviteCode?: unknown): SocialPlayer | undefined {
    if (fromPlayerId && db.players[fromPlayerId]) return db.players[fromPlayerId];
    const code = normCode(inviteCode);
    return code ? this.findByCode(db, code) : undefined;
  }

  respondFriend(playerId: string | undefined, body: { fromPlayerId?: string; inviteCode?: string; accept?: boolean }) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const other = this.resolveOther(db, body.fromPlayerId, body.inviteCode);
    if (!other || !me.incoming.includes(other.playerId)) return { ok: false, message: '这条好友申请已不存在' };
    if (body.accept) {
      this.link(me, other);
      this.store.write(db);
      return { ok: true, message: '已和 ' + other.socialName + ' 成为好友', friend: this.card(other) };
    }
    me.incoming = me.incoming.filter((x) => x !== other.playerId);
    other.outgoing = other.outgoing.filter((x) => x !== me.playerId);
    this.store.write(db);
    return { ok: true, message: '已忽略 ' + other.socialName + ' 的好友申请' };
  }

  removeFriend(playerId: string | undefined, body: { friendPlayerId?: string; inviteCode?: string }) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const other = this.resolveOther(db, body.friendPlayerId, body.inviteCode);
    if (!other || !me.friends.includes(other.playerId)) return { ok: false, message: '对方不在你的好友列表里' };
    me.friends = me.friends.filter((x) => x !== other.playerId);
    other.friends = other.friends.filter((x) => x !== me.playerId);
    this.store.write(db);
    return { ok: true, message: '已删除好友 ' + other.socialName };
  }

  invitePreview(code: string, playerId?: string) {
    const db = this.db();
    const c = normCode(decodeURIComponent(code || ''));
    const target = this.findByCode(db, c);
    if (!target) return { ok: false, message: '邀请码不存在' };
    const me = playerId ? db.players[this.pid(playerId)] : undefined;
    return {
      ok: true,
      card: this.card(target),
      isSelf: Boolean(me && me.playerId === target.playerId),
      isFriend: Boolean(me && me.friends.includes(target.playerId)),
    };
  }

  // ==================== 邀请好友奖励 ====================

  private inviteAccount(db: SocialDb, playerId: string): InviteAccount {
    let a = db.inviteAccounts[playerId];
    if (!a) {
      a = { inviteeGiftClaimed: false, perInviteClaimed: 0, milestonesClaimed: [] };
      db.inviteAccounts[playerId] = a;
    }
    if (!Array.isArray(a.milestonesClaimed)) a.milestonesClaimed = [];
    a.perInviteClaimed = Math.max(0, Math.floor(Number(a.perInviteClaimed) || 0));
    return a;
  }

  private inviteStatus(db: SocialDb, me: SocialPlayer) {
    const acc = this.inviteAccount(db, me.playerId);
    const mine = db.invites.filter((r) => r.inviterPlayerId === me.playerId);
    const qualified = mine.filter((r) => r.qualified);
    const qualifiedCount = qualified.length;
    const unclaimedQualified = qualified.filter((r) => !r.inviterRewardClaimed).length;
    const claimablePerInvite = Math.max(0, Math.min(unclaimedQualified, INVITE_PER_REWARD_CAP - acc.perInviteClaimed));
    const nameOf = (id: string) => db.players[id]?.socialName || '风语农夫的小农场';
    const inviter = acc.inviterPlayerId ? db.players[acc.inviterPlayerId] : undefined;
    const myRelation = db.invites.find((r) => r.inviteePlayerId === me.playerId);
    return {
      qualifiedCount,
      totalInvited: mine.length,
      pending: mine
        .filter((r) => !r.qualified)
        .map((r) => ({
          playerId: r.inviteePlayerId,
          socialName: nameOf(r.inviteePlayerId),
          farmClaimed: Boolean(r.farmClaimed),
          harvestCount: r.harvestCount || 0,
          needHarvests: INVITE_QUALIFY_HARVESTS,
        })),
      qualifiedInvitees: qualified.map((r) => ({
        playerId: r.inviteePlayerId,
        socialName: nameOf(r.inviteePlayerId),
        rewardClaimed: Boolean(r.inviterRewardClaimed),
      })),
      claimablePerInvite,
      perInviteClaimed: acc.perInviteClaimed,
      perInviteCap: INVITE_PER_REWARD_CAP,
      perInviteReward: INVITE_PER_REWARD,
      milestones: INVITE_MILESTONES.map((m) => ({
        need: m.need,
        reward: m.reward,
        claimed: acc.milestonesClaimed.includes(m.need),
        reached: qualifiedCount >= m.need,
      })),
      bound: Boolean(acc.inviterPlayerId),
      inviter: inviter ? { playerId: inviter.playerId, socialName: inviter.socialName, inviteCode: inviter.inviteCode } : null,
      inviteeQualified: Boolean(myRelation?.qualified),
      inviteeGiftClaimed: Boolean(acc.inviteeGiftClaimed),
      inviteeGift: INVITEE_GIFT,
      qualifyHarvests: INVITE_QUALIFY_HARVESTS,
    };
  }

  getInvites(playerId?: string) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const status = this.inviteStatus(db, me);
    this.store.write(db);
    return { ok: true, ...status };
  }

  bindInviter(
    playerId: string | undefined,
    inviteCode: unknown,
    opts: { farmClaimed?: boolean; harvestCount?: number } = {},
  ) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const code = normCode(inviteCode);
    const fail = (message: string) => ({ ok: false, message, ...this.inviteStatus(db, me) });
    if (!/^FY-[A-Z0-9]{5,6}$/.test(code)) return fail('邀请码格式不对，应为 FY- 加 5–6 位字母数字');
    const inviter = this.findByCode(db, code);
    if (!inviter) return fail('没有找到这个邀请码对应的农场');
    if (inviter.playerId === me.playerId) return fail('不能填写自己的邀请码哦');
    const acc = this.inviteAccount(db, me.playerId);
    if (acc.inviterPlayerId || db.invites.some((r) => r.inviteePlayerId === me.playerId)) {
      const bound = acc.inviterPlayerId ? db.players[acc.inviterPlayerId] : undefined;
      if (acc.inviterPlayerId === inviter.playerId) return fail('你已经绑定过 ' + (bound?.socialName || '这位好友') + ' 的邀请了');
      return fail('每个账号只能绑定 1 次邀请人' + (bound ? '（已绑定 ' + bound.socialName + '）' : ''));
    }
    // 防止互相邀请刷奖励：对方是通过我的邀请进来的，我不能再绑定对方
    if (db.invites.some((r) => r.inviterPlayerId === me.playerId && r.inviteePlayerId === inviter.playerId)) {
      return fail('对方是你邀请来的好友，不能再绑定对方为邀请人');
    }
    const harvestCount = num(opts.harvestCount, 0);
    const farmClaimed = opts.farmClaimed === true;
    const qualified = farmClaimed && harvestCount >= INVITE_QUALIFY_HARVESTS;
    const rel: InviteRelation = {
      inviterPlayerId: inviter.playerId,
      inviteePlayerId: me.playerId,
      farmClaimed,
      harvestCount,
      qualified,
      qualifiedAt: qualified ? Date.now() : undefined,
      inviterRewardClaimed: false,
      createdAt: Date.now(),
    };
    db.invites.push(rel);
    acc.inviterPlayerId = inviter.playerId;
    // 绑定邀请关系同时自动成为好友
    this.link(me, inviter);
    this.store.write(db);
    return {
      ok: true,
      message:
        '已绑定 ' + inviter.socialName + ' 的邀请并成为好友' + (acc.inviteeGiftClaimed ? '' : '，可领取新人礼 50 金币 + 催熟露 ×3'),
      friend: this.card(inviter),
      ...this.inviteStatus(db, me),
    };
  }

  syncInviteProgress(playerId: string | undefined, body: { farmClaimed?: boolean; harvestCount?: number }) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const rel = db.invites.find((r) => r.inviteePlayerId === me.playerId);
    let newlyQualified = false;
    if (rel) {
      if (body?.farmClaimed === true) rel.farmClaimed = true;
      const h = num(body?.harvestCount, rel.harvestCount || 0);
      rel.harvestCount = Math.max(rel.harvestCount || 0, h);
      if (!rel.qualified && rel.farmClaimed && rel.harvestCount >= INVITE_QUALIFY_HARVESTS) {
        rel.qualified = true;
        rel.qualifiedAt = Date.now();
        newlyQualified = true;
      }
    }
    this.store.write(db);
    return { ok: true, boundAsInvitee: Boolean(rel), newlyQualified, qualified: Boolean(rel?.qualified), ...this.inviteStatus(db, me) };
  }

  claimPerInvite(playerId: string | undefined) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const acc = this.inviteAccount(db, me.playerId);
    const qualified = db.invites.filter((r) => r.inviterPlayerId === me.playerId && r.qualified);
    const unclaimed = qualified.filter((r) => !r.inviterRewardClaimed);
    const room = Math.max(0, INVITE_PER_REWARD_CAP - acc.perInviteClaimed);
    if (unclaimed.length === 0) return { ok: false, message: '暂时没有待领取的邀请奖励', reward: null, count: 0, ...this.inviteStatus(db, me) };
    if (room === 0) return { ok: false, message: '单次邀请奖励已达上限 ' + INVITE_PER_REWARD_CAP + ' 次', reward: null, count: 0, ...this.inviteStatus(db, me) };
    const count = Math.min(unclaimed.length, room);
    unclaimed.slice(0, count).forEach((r) => {
      r.inviterRewardClaimed = true;
    });
    acc.perInviteClaimed += count;
    this.store.write(db);
    const reward = { coins: INVITE_PER_REWARD.coins * count, dew: INVITE_PER_REWARD.dew * count };
    return {
      ok: true,
      count,
      reward,
      message: '领取 ' + count + ' 份邀请奖励：金币 +' + reward.coins + '、催熟露 ×' + reward.dew,
      ...this.inviteStatus(db, me),
    };
  }

  claimMilestone(playerId: string | undefined, milestone: unknown) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const acc = this.inviteAccount(db, me.playerId);
    const need = Math.floor(Number(milestone));
    const m = INVITE_MILESTONES.find((x) => x.need === need);
    const fail = (message: string) => ({ ok: false, message, reward: null, ...this.inviteStatus(db, me) });
    if (!m) return fail('没有这个里程碑');
    if (acc.milestonesClaimed.includes(need)) return fail('这一档奖励已经领取过了');
    const qualifiedCount = db.invites.filter((r) => r.inviterPlayerId === me.playerId && r.qualified).length;
    if (qualifiedCount < need) return fail('有效邀请还差 ' + (need - qualifiedCount) + ' 人');
    acc.milestonesClaimed.push(need);
    let seed: { cropId: string; rarity: string } | undefined;
    if (m.reward.seedRarities && m.reward.seedRarities.length) {
      // 3 人档：稀有 60% / 史诗 30% / 传说 10%；10 人档：传说。绝不出现神秘
      let rarity: string = m.reward.seedRarities[0];
      if (m.reward.seedRarities.length > 1) {
        const roll = Math.random();
        rarity = roll < 0.6 ? 'rare' : roll < 0.9 ? 'epic' : 'legend';
      }
      seed = { cropId: INVITE_CROPS[Math.floor(Math.random() * INVITE_CROPS.length)], rarity };
    }
    this.store.write(db);
    const reward = { coins: m.reward.coins, dew: m.reward.dew || 0, shield: m.reward.shield || 0, seed };
    return { ok: true, milestone: need, reward, message: '已领取邀满 ' + need + ' 人奖励', ...this.inviteStatus(db, me) };
  }

  claimInviteeGift(playerId: string | undefined) {
    const db = this.db();
    const me = this.ensurePlayer(db, this.pid(playerId));
    const acc = this.inviteAccount(db, me.playerId);
    const fail = (message: string) => ({ ok: false, message, reward: null, ...this.inviteStatus(db, me) });
    if (!acc.inviterPlayerId) return fail('先绑定好友的邀请码才能领取新人礼');
    if (acc.inviteeGiftClaimed) return fail('新人礼每个账号只能领取 1 次');
    acc.inviteeGiftClaimed = true;
    this.store.write(db);
    return { ok: true, reward: { ...INVITEE_GIFT }, message: '新人礼已到账：金币 +50、催熟露 ×3', ...this.inviteStatus(db, me) };
  }
}

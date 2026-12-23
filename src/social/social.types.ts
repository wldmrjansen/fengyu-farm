export type FarmRarity = 'common' | 'rare' | 'epic' | 'legend';

export interface SocialPlayer {
  playerId: string;
  socialName: string;
  inviteCode: string;
  farmName: string;
  farmRarity: FarmRarity;
  defense: number;
  ripePlots: number;
  /** 可被好友偷的成熟地块数 */
  stealablePlots: number;
  friends: string[];
  /** 收到的好友申请（发起方 playerId） */
  incoming: string[];
  /** 发出的好友申请（目标 playerId） */
  outgoing: string[];
  /** 自家地块快照（可选，客户端上报） */
  plots?: SocialPlot[];
  isBot?: boolean;
  /** 已获得的神秘果名片徽章 ID */
  mysticBadges?: string[];
  /** 每日偷菜计数所属日期（北京时间 YYYY-MM-DD） */
  dailyStealDay?: string;
  /** 当日已成功偷菜次数（服务端权威） */
  dailyStealCount?: number;
  updatedAt: number;
}

export interface SocialDb {
  players: Record<string, SocialPlayer>;
  invites: InviteRelation[];
  inviteAccounts: Record<string, InviteAccount>;
  /** 互动动态（按玩家 playerId 记录，每人最多保留最新 30 条） */
  activities?: Record<string, SocialActivityEvent[]>;
}

export interface SocialCard {
  playerId: string;
  socialName: string;
  inviteCode: string;
  farmName: string;
  farmRarity: FarmRarity;
  stars: number;
  defense: number;
  ripePlots: number;
  stealablePlots: number;
  canSteal: boolean;
  /** 神秘果名片徽章 ID */
  mysticBadges: string[];
}

/** 一条邀请关系（invitee 绑定 inviter 的邀请码后建立） */
export interface InviteRelation {
  inviterPlayerId: string;
  inviteePlayerId: string;
  /** 被邀请人是否已领取新手农场 */
  farmClaimed: boolean;
  /** 被邀请人累计收获次数 */
  harvestCount: number;
  /** 有效邀请：已领新手农场且收获 >= 2 次 */
  qualified: boolean;
  qualifiedAt?: number;
  /** 邀请人是否已领取这条邀请的单次奖励 */
  inviterRewardClaimed: boolean;
  createdAt: number;
}

/** 玩家的邀请奖励状态 */
export interface InviteAccount {
  /** 已绑定的邀请人 */
  inviterPlayerId?: string;
  /** 被邀请人新人礼是否已领 */
  inviteeGiftClaimed: boolean;
  /** 邀请人已领取的单次邀请奖励次数（上限 20） */
  perInviteClaimed: number;
  /** 邀请人已领取的里程碑（1 / 3 / 5 / 10） */
  milestonesClaimed: number[];
}

/** 玩家上报的自家地块快照（用于好友拜访序列化与偷菜校验） */
export interface SocialPlot {
  /** 地块在农场中的下标 */
  index?: number;
  cropId: string;
  rarity: string;
  ripe: boolean;
  /** 成熟时刻（毫秒时间戳）；服务端据此判定之后自然成熟 */
  readyAt?: number;
  /** 本次种植时刻，用于识别是否为同一茬作物（保留已被偷份数） */
  plantedAt?: number;
  score?: number;
  yieldQty?: number;
  /** 已被好友偷走的份数（由服务端维护） */
  stolenQty?: number;
}

/** 好友互动动态类型：浇水 / 祝福 / 偷菜成功 / 神秘守护拦截 */
export type SocialActivityType = 'water' | 'bless' | 'steal' | 'mystic_blocked';

/** 一条好友互动动态（记录在被互动方的动态列表里） */
export interface SocialActivityEvent {
  id: string;
  type: SocialActivityType;
  actorId: string;
  actorName: string;
  cropId?: string;
  cropName?: string;
  qty?: number;
  message: string;
  createdAt: number;
  read?: boolean;
}

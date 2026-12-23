/** 邀请好友奖励规则（与前端 src/lib/farm-game.ts 保持一致） */
export const INVITE_QUALIFY_HARVESTS = 2;
export const INVITE_PER_REWARD_CAP = 20;
export const INVITE_PER_REWARD = { coins: 30, dew: 2 };
export const INVITEE_GIFT = { coins: 50, dew: 3 };

export type InviteSeedRarity = 'rare' | 'epic' | 'legend';

export interface MilestoneReward {
  coins: number;
  dew?: number;
  shield?: number;
  /** 随机种子稀有度候选（绝不包含 mystic） */
  seedRarities?: InviteSeedRarity[];
}

export const INVITE_MILESTONES: Array<{ need: number; reward: MilestoneReward }> = [
  { need: 1, reward: { coins: 50, dew: 3 } },
  { need: 3, reward: { coins: 100, seedRarities: ['rare', 'epic', 'legend'] } },
  { need: 5, reward: { coins: 150, shield: 1, dew: 5 } },
  { need: 10, reward: { coins: 300, seedRarities: ['legend'] } },
];

export const INVITE_CROPS = [
  'wheat', 'rice', 'carrot', 'potato', 'onion',
  'cabbage', 'pea', 'tomato', 'chili', 'eggplant',
  'strawberry', 'corn', 'sunflower', 'pumpkin', 'blueberry',
  'mushroom', 'grape', 'apple', 'watermelon', 'pineapple',
];

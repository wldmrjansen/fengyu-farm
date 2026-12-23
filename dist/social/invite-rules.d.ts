export declare const INVITE_QUALIFY_HARVESTS = 2;
export declare const INVITE_PER_REWARD_CAP = 20;
export declare const INVITE_PER_REWARD: {
    coins: number;
    dew: number;
};
export declare const INVITEE_GIFT: {
    coins: number;
    dew: number;
};
export type InviteSeedRarity = 'rare' | 'epic' | 'legend';
export interface MilestoneReward {
    coins: number;
    dew?: number;
    shield?: number;
    seedRarities?: InviteSeedRarity[];
}
export declare const INVITE_MILESTONES: Array<{
    need: number;
    reward: MilestoneReward;
}>;
export declare const INVITE_CROPS: string[];

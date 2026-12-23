export type FarmRarity = 'common' | 'rare' | 'epic' | 'legend';
export interface SocialPlayer {
    playerId: string;
    socialName: string;
    inviteCode: string;
    farmName: string;
    farmRarity: FarmRarity;
    defense: number;
    ripePlots: number;
    stealablePlots: number;
    friends: string[];
    incoming: string[];
    outgoing: string[];
    plots?: SocialPlot[];
    isBot?: boolean;
    mysticBadges?: string[];
    dailyStealDay?: string;
    dailyStealCount?: number;
    updatedAt: number;
}
export interface SocialDb {
    players: Record<string, SocialPlayer>;
    invites: InviteRelation[];
    inviteAccounts: Record<string, InviteAccount>;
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
    mysticBadges: string[];
}
export interface InviteRelation {
    inviterPlayerId: string;
    inviteePlayerId: string;
    farmClaimed: boolean;
    harvestCount: number;
    qualified: boolean;
    qualifiedAt?: number;
    inviterRewardClaimed: boolean;
    createdAt: number;
}
export interface InviteAccount {
    inviterPlayerId?: string;
    inviteeGiftClaimed: boolean;
    perInviteClaimed: number;
    milestonesClaimed: number[];
}
export interface SocialPlot {
    index?: number;
    cropId: string;
    rarity: string;
    ripe: boolean;
    readyAt?: number;
    plantedAt?: number;
    score?: number;
    yieldQty?: number;
    stolenQty?: number;
}
export type SocialActivityType = 'water' | 'bless' | 'steal' | 'mystic_blocked';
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

import { SocialStoreService } from '../store/social-store.service';
import type { SocialActivityEvent, SocialCard } from './social.types';
import { type VisitPlotInput } from './mystic-guard';
export declare const DAILY_STEAL_LIMIT = 5;
export declare function shanghaiDayKey(now?: number): string;
export interface ProfileInput {
    playerId?: string;
    socialName?: string;
    inviteCode?: string;
    farmName?: string;
    farmRarity?: string;
    defense?: number;
    ripePlots?: number;
    stealablePlots?: number;
    plots?: unknown;
    mysticBadges?: unknown;
}
export interface StealInput {
    playerId?: string;
    targetPlayerId?: string;
    plotIndex?: number;
    plot?: VisitPlotInput;
    cropId?: unknown;
    rarity?: unknown;
}
export declare class SocialService {
    private readonly store;
    constructor(store: SocialStoreService);
    private db;
    private newCode;
    private ensurePlayer;
    private card;
    ensurePlayerRecord(playerId: string): void;
    private ownerPlots;
    getMyPlots(playerId?: string): {
        ok: boolean;
        playerId: string;
        synced: boolean;
        plots: {
            index: number;
            cropId: string;
            rarity: string;
            ripe: boolean;
            plantedAt: number | null;
            readyAt: number | null;
            yieldQty: number;
            stolenQty: number;
        }[];
    };
    private pid;
    visitFarm(playerId: string | undefined, targetPlayerId: string | undefined): {
        ok: boolean;
        message: string;
        card?: undefined;
        synced?: undefined;
        plots?: undefined;
        stealablePlots?: undefined;
    } | {
        ok: boolean;
        card: SocialCard;
        synced: boolean;
        plots: import("./mystic-guard").VisitPlotView[];
        stealablePlots: number;
        message?: undefined;
    };
    stealPlot(input: StealInput): {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        message: string;
    } | {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        notSynced: boolean;
        canSteal: boolean;
        message: string;
    } | {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        dailyLimitReached: boolean;
        canSteal: boolean;
        message: string;
    } | {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        canSteal: boolean;
        message: string;
    } | {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        mysticProtected: boolean;
        canSteal: boolean;
        message: string;
    } | {
        dailyStealCount: number;
        dailyStealLimit: number;
        ok: boolean;
        canSteal: boolean;
        plotIndex: number;
        crop: {
            cropId: string;
            rarity: string;
            score: number;
        };
        unitsRemaining: number;
        message: string;
    };
    private pushActivity;
    private activityList;
    interact(input: {
        playerId?: string;
        targetPlayerId?: string;
        action?: unknown;
        phrase?: unknown;
    }): {
        ok: boolean;
        message: string;
    } | {
        ok: boolean;
        event: SocialActivityEvent;
        message: string;
    };
    getActivity(playerId?: string): {
        ok: boolean;
        events: SocialActivityEvent[];
        unread: number;
    };
    markActivityRead(playerId: string | undefined, ids?: unknown): {
        ok: boolean;
        events: SocialActivityEvent[];
        unread: number;
    };
    getProfile(playerId?: string): {
        ok: boolean;
        profile: SocialCard;
    };
    updateProfile(input: ProfileInput): {
        ok: boolean;
        message: string;
        profile: SocialCard;
        plots?: undefined;
        plotsSynced?: undefined;
    } | {
        ok: boolean;
        profile: SocialCard;
        plots: {
            index: number;
            cropId: string;
            rarity: string;
            ripe: boolean;
            plantedAt: number | null;
            readyAt: number | null;
            yieldQty: number;
            stolenQty: number;
        }[];
        plotsSynced: boolean;
        message?: undefined;
    };
    listFriends(playerId?: string): {
        ok: boolean;
        profile: SocialCard;
        friends: SocialCard[];
        incoming: SocialCard[];
        outgoing: SocialCard[];
    };
    private findByCode;
    requestFriend(playerId: string | undefined, inviteCode: unknown): {
        ok: boolean;
        message: string;
        status?: undefined;
        friend?: undefined;
    } | {
        ok: boolean;
        status: string;
        message: string;
        friend: SocialCard;
    };
    private link;
    private resolveOther;
    respondFriend(playerId: string | undefined, body: {
        fromPlayerId?: string;
        inviteCode?: string;
        accept?: boolean;
    }): {
        ok: boolean;
        message: string;
        friend?: undefined;
    } | {
        ok: boolean;
        message: string;
        friend: SocialCard;
    };
    removeFriend(playerId: string | undefined, body: {
        friendPlayerId?: string;
        inviteCode?: string;
    }): {
        ok: boolean;
        message: string;
    };
    invitePreview(code: string, playerId?: string): {
        ok: boolean;
        message: string;
        card?: undefined;
        isSelf?: undefined;
        isFriend?: undefined;
    } | {
        ok: boolean;
        card: SocialCard;
        isSelf: boolean;
        isFriend: boolean;
        message?: undefined;
    };
    private inviteAccount;
    private inviteStatus;
    getInvites(playerId?: string): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
    };
    bindInviter(playerId: string | undefined, inviteCode: unknown, opts?: {
        farmClaimed?: boolean;
        harvestCount?: number;
    }): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        message: string;
    } | {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        message: string;
        friend: SocialCard;
    };
    syncInviteProgress(playerId: string | undefined, body: {
        farmClaimed?: boolean;
        harvestCount?: number;
    }): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        boundAsInvitee: boolean;
        newlyQualified: boolean;
        qualified: boolean;
    };
    claimPerInvite(playerId: string | undefined): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        message: string;
        reward: null;
        count: number;
    } | {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        count: number;
        reward: {
            coins: number;
            dew: number;
        };
        message: string;
    };
    claimMilestone(playerId: string | undefined, milestone: unknown): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        message: string;
        reward: null;
    } | {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        milestone: number;
        reward: {
            coins: number;
            dew: number;
            shield: number;
            seed: {
                cropId: string;
                rarity: string;
            } | undefined;
        };
        message: string;
    };
    claimInviteeGift(playerId: string | undefined): {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        message: string;
        reward: null;
    } | {
        qualifiedCount: number;
        totalInvited: number;
        pending: {
            playerId: string;
            socialName: string;
            farmClaimed: boolean;
            harvestCount: number;
            needHarvests: number;
        }[];
        qualifiedInvitees: {
            playerId: string;
            socialName: string;
            rewardClaimed: boolean;
        }[];
        claimablePerInvite: number;
        perInviteClaimed: number;
        perInviteCap: number;
        perInviteReward: {
            coins: number;
            dew: number;
        };
        milestones: {
            need: number;
            reward: import("./invite-rules").MilestoneReward;
            claimed: boolean;
            reached: boolean;
        }[];
        bound: boolean;
        inviter: {
            playerId: string;
            socialName: string;
            inviteCode: string;
        } | null;
        inviteeQualified: boolean;
        inviteeGiftClaimed: boolean;
        inviteeGift: {
            coins: number;
            dew: number;
        };
        qualifyHarvests: number;
        ok: boolean;
        reward: {
            coins: number;
            dew: number;
        };
        message: string;
    };
}

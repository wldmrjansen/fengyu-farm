import { SocialService, type ProfileInput } from './social.service';
type AuthedReq = {
    authPlayerId: string;
};
export declare class SocialController {
    private readonly service;
    constructor(service: SocialService);
    getProfile(req: AuthedReq): {
        ok: boolean;
        profile: import("./social.types").SocialCard;
    };
    updateProfile(req: AuthedReq, body: ProfileInput): {
        ok: boolean;
        message: string;
        profile: import("./social.types").SocialCard;
        plots?: undefined;
        plotsSynced?: undefined;
    } | {
        ok: boolean;
        profile: import("./social.types").SocialCard;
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
    myPlots(req: AuthedReq): {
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
    visit(req: AuthedReq, targetPlayerId?: string): {
        ok: boolean;
        message: string;
        card?: undefined;
        synced?: undefined;
        plots?: undefined;
        stealablePlots?: undefined;
    } | {
        ok: boolean;
        card: import("./social.types").SocialCard;
        synced: boolean;
        plots: import("./mystic-guard").VisitPlotView[];
        stealablePlots: number;
        message?: undefined;
    };
    steal(req: AuthedReq, body: {
        targetPlayerId?: string;
        plotIndex?: number;
        plot?: Record<string, unknown>;
        cropId?: unknown;
        rarity?: unknown;
    }): {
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
    interact(req: AuthedReq, body: {
        targetPlayerId?: string;
        action?: unknown;
        phrase?: unknown;
    }): {
        ok: boolean;
        message: string;
    } | {
        ok: boolean;
        event: import("./social.types").SocialActivityEvent;
        message: string;
    };
    activity(req: AuthedReq): {
        ok: boolean;
        events: import("./social.types").SocialActivityEvent[];
        unread: number;
    };
    activityRead(req: AuthedReq, body: {
        ids?: unknown;
    }): {
        ok: boolean;
        events: import("./social.types").SocialActivityEvent[];
        unread: number;
    };
    friends(req: AuthedReq): {
        ok: boolean;
        profile: import("./social.types").SocialCard;
        friends: import("./social.types").SocialCard[];
        incoming: import("./social.types").SocialCard[];
        outgoing: import("./social.types").SocialCard[];
    };
    request(req: AuthedReq, body: {
        inviteCode?: string;
    }): {
        ok: boolean;
        message: string;
        status?: undefined;
        friend?: undefined;
    } | {
        ok: boolean;
        status: string;
        message: string;
        friend: import("./social.types").SocialCard;
    };
    respond(req: AuthedReq, body: {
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
        friend: import("./social.types").SocialCard;
    };
    remove(req: AuthedReq, body: {
        friendPlayerId?: string;
        inviteCode?: string;
    }): {
        ok: boolean;
        message: string;
    };
    invite(req: AuthedReq, code: string): {
        ok: boolean;
        message: string;
        card?: undefined;
        isSelf?: undefined;
        isFriend?: undefined;
    } | {
        ok: boolean;
        card: import("./social.types").SocialCard;
        isSelf: boolean;
        isFriend: boolean;
        message?: undefined;
    };
    invites(req: AuthedReq): {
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
    bindInvite(req: AuthedReq, body: {
        inviteCode?: string;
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
        friend: import("./social.types").SocialCard;
    };
    inviteProgress(req: AuthedReq, body: {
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
    claimPerInvite(req: AuthedReq): {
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
    claimMilestone(req: AuthedReq, body: {
        milestone?: number;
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
    claimInvitee(req: AuthedReq): {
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
export {};

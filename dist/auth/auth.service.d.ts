import { SocialService } from '../social/social.service';
export type AuthProvider = 'douyin' | 'dev';
export interface SessionPayload {
    sub: string;
    provider: AuthProvider;
    iat: number;
    exp: number;
}
export interface SessionResult {
    token: string;
    playerId: string;
    expiresAt: number;
    provider: AuthProvider;
}
export declare class AuthService {
    private readonly social;
    private readonly logger;
    private warnedDevSecret;
    constructor(social: SocialService);
    private secret;
    signSession(playerId: string, provider: AuthProvider, ttlSec?: number, nowSec?: number): SessionResult;
    verifySession(token: unknown): SessionPayload | null;
    static douyinPlayerId(openid: string, anonymous: boolean): string;
    douyinLogin(body: {
        code?: unknown;
        anonymousCode?: unknown;
    }): Promise<SessionResult & {
        anonymous: boolean;
    }>;
    devLoginEnabled(): boolean;
    devLogin(body: {
        clientId?: unknown;
    }): SessionResult;
}

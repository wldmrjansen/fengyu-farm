import { AuthService } from './auth.service';
export declare class AuthController {
    private readonly auth;
    constructor(auth: AuthService);
    douyinLogin(body: {
        code?: string;
        anonymousCode?: string;
    }): Promise<import("./auth.service").SessionResult & {
        anonymous: boolean;
    }>;
    devLogin(body: {
        clientId?: string;
    }): import("./auth.service").SessionResult;
}

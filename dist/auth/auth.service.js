"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("node:crypto"));
const social_service_1 = require("../social/social.service");
const SESSION_TTL_SEC = 7 * 24 * 60 * 60;
const DEV_SECRET = 'fengyu-farm-dev-only-session-secret-do-not-use-in-production';
const DOUYIN_CODE2SESSION_URL = 'https://developer.toutiao.com/api/apps/v2/jscode2session';
function b64url(input) {
    return Buffer.from(input).toString('base64url');
}
function isProduction() {
    return process.env.NODE_ENV === 'production';
}
let AuthService = AuthService_1 = class AuthService {
    social;
    logger = new common_1.Logger('Auth');
    warnedDevSecret = false;
    constructor(social) {
        this.social = social;
    }
    secret() {
        const s = process.env.SESSION_SECRET;
        if (typeof s === 'string' && s.trim())
            return s;
        if (isProduction()) {
            this.logger.error('SESSION_SECRET 未配置：生产环境拒绝签发 / 校验会话令牌，请配置足够随机的 SESSION_SECRET');
            throw new common_1.ServiceUnavailableException('服务端会话密钥未配置');
        }
        if (!this.warnedDevSecret) {
            this.warnedDevSecret = true;
            this.logger.warn('SESSION_SECRET 未配置，开发环境使用固定的开发密钥（切勿用于生产）');
        }
        return DEV_SECRET;
    }
    signSession(playerId, provider, ttlSec = SESSION_TTL_SEC, nowSec = Math.floor(Date.now() / 1000)) {
        const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = { sub: playerId, provider, iat: nowSec, exp: nowSec + ttlSec };
        const body = header + '.' + b64url(JSON.stringify(payload));
        const sig = crypto.createHmac('sha256', this.secret()).update(body).digest();
        return { token: body + '.' + b64url(sig), playerId, expiresAt: payload.exp * 1000, provider };
    }
    verifySession(token) {
        if (typeof token !== 'string' || token.length > 2048)
            return null;
        const parts = token.split('.');
        if (parts.length !== 3)
            return null;
        const [h, p, s] = parts;
        if (!/^[A-Za-z0-9_-]+$/.test(h) || !/^[A-Za-z0-9_-]+$/.test(p) || !/^[A-Za-z0-9_-]+$/.test(s))
            return null;
        let header;
        let payload;
        try {
            header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
            payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
        }
        catch {
            return null;
        }
        if (!header || header.alg !== 'HS256')
            return null;
        const expected = crypto.createHmac('sha256', this.secret()).update(h + '.' + p).digest();
        const given = Buffer.from(s, 'base64url');
        if (given.length !== expected.length) {
            crypto.timingSafeEqual(expected, expected);
            return null;
        }
        if (!crypto.timingSafeEqual(given, expected))
            return null;
        if (!payload || typeof payload !== 'object')
            return null;
        if (typeof payload.sub !== 'string' || !payload.sub)
            return null;
        if (payload.provider !== 'douyin' && payload.provider !== 'dev')
            return null;
        if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp))
            return null;
        const nowSec = Math.floor(Date.now() / 1000);
        if (payload.exp <= nowSec)
            return null;
        if (typeof payload.iat === 'number' && payload.iat > nowSec + 300)
            return null;
        return { sub: payload.sub, provider: payload.provider, iat: payload.iat, exp: payload.exp };
    }
    static douyinPlayerId(openid, anonymous) {
        const digest = crypto.createHash('sha256').update((anonymous ? 'anon:' : 'user:') + openid).digest('hex');
        return (anonymous ? 'dy_anon_' : 'dy_') + digest.slice(0, 24);
    }
    async douyinLogin(body) {
        const code = typeof body?.code === 'string' ? body.code.trim() : '';
        const anonymousCode = typeof body?.anonymousCode === 'string' ? body.anonymousCode.trim() : '';
        if (!code && !anonymousCode)
            throw new common_1.BadRequestException('缺少登录凭证 code');
        const appid = process.env.DOUYIN_APP_ID || '';
        const secret = process.env.DOUYIN_APP_SECRET || '';
        if (!appid || !secret) {
            this.logger.error('DOUYIN_APP_ID / DOUYIN_APP_SECRET 未配置，无法进行抖音登录');
            throw new common_1.ServiceUnavailableException('抖音登录暂未配置');
        }
        let json;
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 8000);
            try {
                const resp = await fetch(DOUYIN_CODE2SESSION_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ appid, secret, code, anonymous_code: anonymousCode }),
                    signal: ctrl.signal,
                });
                json = await resp.json();
            }
            finally {
                clearTimeout(timer);
            }
        }
        catch {
            this.logger.warn('抖音 code2session 请求失败');
            throw new common_1.ServiceUnavailableException('抖音登录服务暂时不可用');
        }
        const errNo = json && typeof json === 'object' ? (json.err_no ?? json.error ?? 0) : -1;
        const data = json && typeof json.data === 'object' && json.data ? json.data : json;
        if (errNo !== 0 || !data) {
            this.logger.warn('抖音 code2session 校验失败 err_no=' + String(errNo));
            throw new common_1.UnauthorizedException('抖音登录凭证无效或已过期');
        }
        const openid = typeof data.openid === 'string' ? data.openid : '';
        const anonOpenid = typeof data.anonymous_openid === 'string' ? data.anonymous_openid : '';
        let playerId;
        let anonymous = false;
        if (openid) {
            playerId = AuthService_1.douyinPlayerId(openid, false);
        }
        else if (anonOpenid) {
            anonymous = true;
            playerId = AuthService_1.douyinPlayerId(anonOpenid, true);
        }
        else {
            throw new common_1.UnauthorizedException('抖音登录凭证无效或已过期');
        }
        this.social.ensurePlayerRecord(playerId);
        return { ...this.signSession(playerId, 'douyin'), anonymous };
    }
    devLoginEnabled() {
        return !isProduction() || process.env.ALLOW_DEV_AUTH === 'true';
    }
    devLogin(body) {
        if (!this.devLoginEnabled())
            throw new common_1.ForbiddenException('开发登录在生产环境已关闭');
        const raw = typeof body?.clientId === 'string' ? body.clientId : '';
        const clean = raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) || 'guest';
        const playerId = 'dev_' + clean;
        this.social.ensurePlayerRecord(playerId);
        return this.signSession(playerId, 'dev');
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [social_service_1.SocialService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
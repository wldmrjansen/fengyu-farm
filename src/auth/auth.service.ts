import { ForbiddenException, Injectable, Logger, ServiceUnavailableException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import * as crypto from 'node:crypto';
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
  /** 过期时刻（毫秒时间戳） */
  expiresAt: number;
  provider: AuthProvider;
}

const SESSION_TTL_SEC = 7 * 24 * 60 * 60;
const DEV_SECRET = 'fengyu-farm-dev-only-session-secret-do-not-use-in-production';
const DOUYIN_CODE2SESSION_URL = 'https://developer.toutiao.com/api/apps/v2/jscode2session';

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString('base64url');
}

function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger('Auth');
  private warnedDevSecret = false;

  constructor(private readonly social: SocialService) {}

  private secret(): string {
    const s = process.env.SESSION_SECRET;
    if (typeof s === 'string' && s.trim()) return s;
    if (isProduction()) {
      this.logger.error('SESSION_SECRET 未配置：生产环境拒绝签发 / 校验会话令牌，请配置足够随机的 SESSION_SECRET');
      throw new ServiceUnavailableException('服务端会话密钥未配置');
    }
    if (!this.warnedDevSecret) {
      this.warnedDevSecret = true;
      this.logger.warn('SESSION_SECRET 未配置，开发环境使用固定的开发密钥（切勿用于生产）');
    }
    return DEV_SECRET;
  }

  signSession(playerId: string, provider: AuthProvider, ttlSec = SESSION_TTL_SEC, nowSec = Math.floor(Date.now() / 1000)): SessionResult {
    const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload: SessionPayload = { sub: playerId, provider, iat: nowSec, exp: nowSec + ttlSec };
    const body = header + '.' + b64url(JSON.stringify(payload));
    const sig = crypto.createHmac('sha256', this.secret()).update(body).digest();
    return { token: body + '.' + b64url(sig), playerId, expiresAt: payload.exp * 1000, provider };
  }

  /** 严格校验：格式、算法、HMAC-SHA256 签名（常量时间比较）、过期时间 */
  verifySession(token: unknown): SessionPayload | null {
    if (typeof token !== 'string' || token.length > 2048) return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [h, p, s] = parts;
    if (!/^[A-Za-z0-9_-]+$/.test(h) || !/^[A-Za-z0-9_-]+$/.test(p) || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
    let header: any;
    let payload: any;
    try {
      header = JSON.parse(Buffer.from(h, 'base64url').toString('utf8'));
      payload = JSON.parse(Buffer.from(p, 'base64url').toString('utf8'));
    } catch {
      return null;
    }
    if (!header || header.alg !== 'HS256') return null;
    const expected = crypto.createHmac('sha256', this.secret()).update(h + '.' + p).digest();
    const given = Buffer.from(s, 'base64url');
    if (given.length !== expected.length) {
      // 长度不同也做一次等长比较，避免通过耗时泄露
      crypto.timingSafeEqual(expected, expected);
      return null;
    }
    if (!crypto.timingSafeEqual(given, expected)) return null;
    if (!payload || typeof payload !== 'object') return null;
    if (typeof payload.sub !== 'string' || !payload.sub) return null;
    if (payload.provider !== 'douyin' && payload.provider !== 'dev') return null;
    if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp)) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp <= nowSec) return null;
    if (typeof payload.iat === 'number' && payload.iat > nowSec + 300) return null;
    return { sub: payload.sub, provider: payload.provider, iat: payload.iat, exp: payload.exp };
  }

  /** 抖音 openid / anonymous_openid -> 稳定 playerId（不直接暴露 openid） */
  static douyinPlayerId(openid: string, anonymous: boolean): string {
    const digest = crypto.createHash('sha256').update((anonymous ? 'anon:' : 'user:') + openid).digest('hex');
    return (anonymous ? 'dy_anon_' : 'dy_') + digest.slice(0, 24);
  }

  async douyinLogin(body: { code?: unknown; anonymousCode?: unknown }): Promise<SessionResult & { anonymous: boolean }> {
    const code = typeof body?.code === 'string' ? body.code.trim() : '';
    const anonymousCode = typeof body?.anonymousCode === 'string' ? body.anonymousCode.trim() : '';
    if (!code && !anonymousCode) throw new BadRequestException('缺少登录凭证 code');
    const appid = process.env.DOUYIN_APP_ID || '';
    const secret = process.env.DOUYIN_APP_SECRET || '';
    if (!appid || !secret) {
      this.logger.error('DOUYIN_APP_ID / DOUYIN_APP_SECRET 未配置，无法进行抖音登录');
      throw new ServiceUnavailableException('抖音登录暂未配置');
    }
    let json: any;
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
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // 不记录请求体（含 secret）与响应细节
      this.logger.warn('抖音 code2session 请求失败');
      throw new ServiceUnavailableException('抖音登录服务暂时不可用');
    }
    const errNo = json && typeof json === 'object' ? (json.err_no ?? json.error ?? 0) : -1;
    const data = json && typeof json.data === 'object' && json.data ? json.data : json;
    if (errNo !== 0 || !data) {
      this.logger.warn('抖音 code2session 校验失败 err_no=' + String(errNo));
      throw new UnauthorizedException('抖音登录凭证无效或已过期');
    }
    const openid = typeof data.openid === 'string' ? data.openid : '';
    const anonOpenid = typeof data.anonymous_openid === 'string' ? data.anonymous_openid : '';
    let playerId: string;
    let anonymous = false;
    if (openid) {
      playerId = AuthService.douyinPlayerId(openid, false);
    } else if (anonOpenid) {
      anonymous = true;
      playerId = AuthService.douyinPlayerId(anonOpenid, true);
    } else {
      throw new UnauthorizedException('抖音登录凭证无效或已过期');
    }
    // session_key 仅存在于抖音响应中，绝不返回给客户端、绝不写日志
    this.social.ensurePlayerRecord(playerId);
    return { ...this.signSession(playerId, 'douyin'), anonymous };
  }

  devLoginEnabled(): boolean {
    return !isProduction() || process.env.ALLOW_DEV_AUTH === 'true';
  }

  devLogin(body: { clientId?: unknown }): SessionResult {
    if (!this.devLoginEnabled()) throw new ForbiddenException('开发登录在生产环境已关闭');
    const raw = typeof body?.clientId === 'string' ? body.clientId : '';
    const clean = raw.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) || 'guest';
    const playerId = 'dev_' + clean;
    this.social.ensurePlayerRecord(playerId);
    return this.signSession(playerId, 'dev');
  }
}

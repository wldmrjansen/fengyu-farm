import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

/** 校验 Authorization: Bearer <token>，并把令牌中的 sub 写入 req.authPlayerId */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const raw = req?.headers?.authorization ?? req?.headers?.Authorization;
    const header = Array.isArray(raw) ? raw[0] : raw;
    if (typeof header !== 'string' || !header.trim()) throw new UnauthorizedException('请先登录');
    const m = /^Bearer\s+(\S+)\s*$/i.exec(header.trim());
    if (!m) throw new UnauthorizedException('登录凭证格式不正确');
    const payload = this.auth.verifySession(m[1]);
    if (!payload) throw new UnauthorizedException('登录已失效，请重新登录');
    req.authPlayerId = payload.sub;
    req.authProvider = payload.provider;
    return true;
  }
}

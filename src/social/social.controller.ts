import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { SocialService, type ProfileInput } from './social.service';

type AuthedReq = { authPlayerId: string };

/**
 * 所有 /api/social/* 接口都需要登录会话（Authorization: Bearer <token>）。
 * 操作者 playerId 一律取自已校验令牌的 req.authPlayerId，绝不信任客户端在 query / body 里传的 playerId，杜绝冒充。
 */
@UseGuards(AuthGuard)
@Controller('api/social')
export class SocialController {
  constructor(private readonly service: SocialService) {}

  @Get('profile')
  getProfile(@Req() req: AuthedReq) {
    return this.service.getProfile(req.authPlayerId);
  }

  @Post('profile')
  updateProfile(@Req() req: AuthedReq, @Body() body: ProfileInput) {
    return this.service.updateProfile({ ...(body || {}), playerId: req.authPlayerId });
  }

  /** 主人拉取服务端保存的自家地块（含权威 stolenQty） */
  @Get('my-plots')
  myPlots(@Req() req: AuthedReq) {
    return this.service.getMyPlots(req.authPlayerId);
  }

  // ---------- 拜访 / 偷菜（神秘限定果「神秘守护」不可偷） ----------

  @Get('visit')
  visit(@Req() req: AuthedReq, @Query('targetPlayerId') targetPlayerId?: string) {
    return this.service.visitFarm(req.authPlayerId, targetPlayerId);
  }

  @Post('steal')
  steal(@Req() req: AuthedReq, @Body() body: { targetPlayerId?: string; plotIndex?: number; plot?: Record<string, unknown>; cropId?: unknown; rarity?: unknown }) {
    return this.service.stealPlot({ ...(body || {}), playerId: req.authPlayerId });
  }

  // ---------- 好友互动动态 ----------

  @Post('interact')
  interact(@Req() req: AuthedReq, @Body() body: { targetPlayerId?: string; action?: unknown; phrase?: unknown }) {
    return this.service.interact({ ...(body || {}), playerId: req.authPlayerId });
  }

  @Get('activity')
  activity(@Req() req: AuthedReq) {
    return this.service.getActivity(req.authPlayerId);
  }

  @Post('activity/read')
  activityRead(@Req() req: AuthedReq, @Body() body: { ids?: unknown }) {
    return this.service.markActivityRead(req.authPlayerId, body?.ids);
  }

  @Get('friends')
  friends(@Req() req: AuthedReq) {
    return this.service.listFriends(req.authPlayerId);
  }

  @Post('friends/request')
  request(@Req() req: AuthedReq, @Body() body: { inviteCode?: string }) {
    return this.service.requestFriend(req.authPlayerId, body?.inviteCode);
  }

  @Post('friends/respond')
  respond(@Req() req: AuthedReq, @Body() body: { fromPlayerId?: string; inviteCode?: string; accept?: boolean }) {
    return this.service.respondFriend(req.authPlayerId, body || {});
  }

  @Post('friends/remove')
  remove(@Req() req: AuthedReq, @Body() body: { friendPlayerId?: string; inviteCode?: string }) {
    return this.service.removeFriend(req.authPlayerId, body || {});
  }

  @Get('invite/:code')
  invite(@Req() req: AuthedReq, @Param('code') code: string) {
    return this.service.invitePreview(code, req.authPlayerId);
  }

  // ---------- 邀请好友奖励 ----------

  @Get('invites')
  invites(@Req() req: AuthedReq) {
    return this.service.getInvites(req.authPlayerId);
  }

  @Post('invites/bind')
  bindInvite(@Req() req: AuthedReq, @Body() body: { inviteCode?: string; farmClaimed?: boolean; harvestCount?: number }) {
    return this.service.bindInviter(req.authPlayerId, body?.inviteCode, body || {});
  }

  @Post('invites/progress')
  inviteProgress(@Req() req: AuthedReq, @Body() body: { farmClaimed?: boolean; harvestCount?: number }) {
    return this.service.syncInviteProgress(req.authPlayerId, body || {});
  }

  @Post('invites/claim-per-invite')
  claimPerInvite(@Req() req: AuthedReq) {
    return this.service.claimPerInvite(req.authPlayerId);
  }

  @Post('invites/claim-milestone')
  claimMilestone(@Req() req: AuthedReq, @Body() body: { milestone?: number }) {
    return this.service.claimMilestone(req.authPlayerId, body?.milestone);
  }

  @Post('invites/claim-invitee')
  claimInvitee(@Req() req: AuthedReq) {
    return this.service.claimInviteeGift(req.authPlayerId);
  }
}

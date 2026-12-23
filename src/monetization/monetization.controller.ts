import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { MonetizationService } from './monetization.service';
import type { AdRewardType, ShopSkuId } from './monetization.types';

@Controller('api')
export class MonetizationController {
  constructor(private readonly service: MonetizationService) {}

  @Post('auth/login')
  login(@Body() body: { code?: string; deviceId?: string }) {
    return this.service.login(body || {});
  }

  @Get('shop/catalog')
  catalog() {
    return this.service.getCatalog();
  }

  @Get('shop/entitlements')
  entitlements(@Query('playerId') playerId?: string) {
    return this.service.getEntitlements(playerId || 'player_guest');
  }

  @Post('pay/create-order')
  createOrder(@Body() body: { playerId?: string; skuId: ShopSkuId }) {
    return this.service.createOrder(body?.playerId || 'player_guest', body?.skuId);
  }

  @Post('pay/verify')
  verifyOrder(@Body() body: { playerId?: string; orderId: string }) {
    return this.service.verifyOrder(body?.playerId || 'player_guest', body?.orderId);
  }

  @Post('ads/reward')
  adReward(@Body() body: { playerId?: string; rewardType: AdRewardType }) {
    return this.service.claimAdReward(body?.playerId || 'player_guest', body?.rewardType);
  }
}

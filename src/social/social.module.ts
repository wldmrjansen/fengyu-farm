import { Module } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AuthService } from '../auth/auth.service';
import { SocialStoreService } from '../store/social-store.service';
import { SocialController } from './social.controller';
import { SocialService } from './social.service';

@Module({
  controllers: [SocialController],
  providers: [SocialStoreService, SocialService, AuthService, AuthGuard],
  exports: [SocialService],
})
export class SocialModule {}

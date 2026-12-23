import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { HealthController } from './app.controller';
import { LoggerMiddleware } from './logger.middleware';
import { MonetizationModule } from './monetization/monetization.module';
import { SocialModule } from './social/social.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [MonetizationModule, SocialModule, AuthModule],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}

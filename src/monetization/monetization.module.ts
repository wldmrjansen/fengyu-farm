import { Module } from '@nestjs/common';
import { JsonStoreService } from '../store/json-store.service';
import { MonetizationController } from './monetization.controller';
import { MonetizationService } from './monetization.service';

@Module({
  controllers: [MonetizationController],
  providers: [JsonStoreService, MonetizationService],
})
export class MonetizationModule {}

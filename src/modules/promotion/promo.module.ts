import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PromoService } from './promo.service';
import { PromoController } from './promo.controller';
import { PromotionRepository } from './promotion.repository';
import { PromotionQueryRepository } from './promotion-query.repository';
import { Promotion } from './entities/promotion.entity';
import { PromotionImage } from './entities/promotion-image.entity';
import { AuthenticationModule } from '../authentication/authentication.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Promotion, PromotionImage]),
    ConfigModule,
    AuthenticationModule,
  ],
  providers: [PromoService, PromotionRepository, PromotionQueryRepository],
  controllers: [PromoController],
  exports: [PromoService],
})
export class PromoModule {}

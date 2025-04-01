import { Module } from '@nestjs/common';
import { PromoService } from './promo.service';
import { PromoController } from './promo.controller';
import PromoRepository from './promo.repository';
import { ConfigModule } from '@nestjs/config';
import { AuthenticationModule } from '../authentication/authentication.module';
import { FilesModule } from '../files/files.module';

@Module({
  imports: [ConfigModule, AuthenticationModule, FilesModule],
  providers: [PromoService, PromoRepository],
  controllers: [PromoController],
  exports: [PromoService],
})
export class PromoModule {}

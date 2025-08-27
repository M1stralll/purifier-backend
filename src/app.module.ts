import { join } from 'path';
import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';

import { MulterModule } from '@nestjs/platform-express';
import { typeOrmConfig } from './config/typeorm.config';
import { UsersModule } from './modules/users/users.module';
import { AuthenticationModule } from './modules/authentication/authentication.module';
import { FilesModule } from './modules/files/files.module';
import { BrandsModule } from './modules/brands/brands.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { PromoModule } from './modules/promotion/promo.module';
import { CronService } from './services/cron.service';
import { CronModule } from './services/cron.module';
import { TelegramModule } from './services/telegram.module';
import { TelegramService } from './services/telegram.service';
import { NewsModule } from './modules/news/news.module';
import { ProductsModule } from './modules/products/products.module';
import { SubCategoriesModule } from './modules/subCategories/subCategories.module';
import { CategoriesModule } from './modules/categories/categories.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '../..', 'public'),
      serveStaticOptions: {
        index: false,
      },
    }),
    MulterModule.register({
      dest: './public',
    }),
    CronModule,
    TelegramModule,
    ProductsModule,
    PromoModule,
    NewsModule,
    UsersModule,
    FilesModule,
    AuthenticationModule,
    BrandsModule,
    MaintenanceModule,
    CategoriesModule,
    SubCategoriesModule,
    ConfigModule.forRoot({
      envFilePath: '.env',
      validationSchema: Joi.object({
        POSTGRES_HOST: Joi.string().required(),
        POSTGRES_PORT: Joi.number().required(),
        POSTGRES_USER: Joi.string().required(),
        POSTGRES_PASSWORD: Joi.string().required(),
        POSTGRES_DB: Joi.string().required(),
      }),
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
  ],
  controllers: [],
  providers: [CronService, TelegramService],
})
export class AppModule implements OnModuleInit {
  constructor(private readonly cronService: CronService) {}

  onModuleInit() {
    this.cronService.startCronJob();
  }
}

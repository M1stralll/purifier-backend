import { Module } from '@nestjs/common';

import { ConfigModule } from '@nestjs/config';
import { AuthenticationModule } from '../authentication/authentication.module';
import { FilesModule } from '../files/files.module';
import { NewsService } from './news.service';
import NewsRepository from './news.repository';
import { NewsController } from './news.controller';

@Module({
  imports: [ConfigModule, AuthenticationModule, FilesModule],
  providers: [NewsService, NewsRepository],
  controllers: [NewsController],
  exports: [NewsService],
})
export class NewsModule {}

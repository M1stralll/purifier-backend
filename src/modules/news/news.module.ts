import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthenticationModule } from '../authentication/authentication.module';
import { FilesModule } from '../files/files.module';
import { NewsService } from './news.service';
import NewsRepository from './news.repository';
import { NewsQueryRepository } from './news-query.repository';
import { NewsController } from './news.controller';
import { News } from './entities/news.entity';
import { NewsImage } from './entities/news-image.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([News, NewsImage]),
    ConfigModule,
    AuthenticationModule,
    forwardRef(() => FilesModule),
  ],
  providers: [NewsService, NewsRepository, NewsQueryRepository],
  controllers: [NewsController],
  exports: [NewsService],
})
export class NewsModule {}
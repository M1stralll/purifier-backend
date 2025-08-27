import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { News } from './news.entity';

@Entity('news_images')
@Index('idx_news_images_news_id', ['newsId'])
@Index('idx_news_images_position', ['position'])
export class NewsImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  url: string;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ name: 'newsId' })
  newsId: number;

  @ManyToOne(() => News, (news) => news.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'newsId' })
  news: News;
}
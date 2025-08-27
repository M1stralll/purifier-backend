import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { NewsImage } from './news-image.entity';

@Entity('news')
@Index('idx_news_slug', ['slug'])
@Index('idx_news_create_date', ['createDate'])
export class News {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text', unique: true })
  slug: string;

  @Column({ type: 'text', name: 'shortDescription' })
  shortDescription: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'timestamp', name: 'createDate' })
  createDate: Date;

  @Column({ type: 'boolean', name: 'withCatalogButton', default: false })
  withCatalogButton: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => NewsImage, (newsImage) => newsImage.news, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  images: NewsImage[];
}
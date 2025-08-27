import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Product } from './product.entity';

/**
 * ProductImage entity representing the product_images table
 */
@Entity('product_images')
@Index('idx_product_images_productId', ['productId'])
@Index('idx_product_images_position', ['position'])
export class ProductImage {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  url: string;

  @Column({ type: 'int', default: 0 })
  position: number;

  @Column({ name: 'productId' })
  productId: number;

  @ManyToOne(() => Product, (product) => product.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'productId' })
  product: Product;
}
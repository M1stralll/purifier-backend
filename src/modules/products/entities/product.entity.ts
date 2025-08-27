import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { Brand } from '../../brands/entities/brand.entity';
import { Category } from '../../categories/entities/category.entity';
import { SubCategory } from '../../subCategories/entities/subcategory.entity';
import { ProductImage } from './product-image.entity';

/**
 * Product entity representing the products table
 */
@Entity('products')
@Index('idx_products_slug', ['slug'])
@Index('idx_products_brandId', ['brandId'])
@Index('idx_products_categoryId', ['categoryId'])
@Index('idx_products_subCategoryId', ['subCategoryId'])
@Index('idx_products_isActive', ['isActive'])
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  characteristics: string;

  @Column({ type: 'text' })
  points: string;

  @Column({ type: 'int', nullable: true })
  price: number;

  @Column({ type: 'text', nullable: true })
  slug: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'int', nullable: true })
  brandId: number;

  @Column({ type: 'int', nullable: true })
  categoryId: number;

  @Column({ type: 'int', nullable: true })
  subCategoryId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relations
  @ManyToOne(() => Brand, (brand) => brand.products, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'brandId' })
  brand: Brand;

  @ManyToOne(() => Category, (category) => category.products, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.products, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'subCategoryId' })
  subCategory: SubCategory;

  @OneToMany(() => ProductImage, (productImage) => productImage.product, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  images: ProductImage[];
}

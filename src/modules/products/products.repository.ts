import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { FilesService } from '../files/files.service';
import { ProductDto } from './dto/product.dto';
import { Product } from './entities/product.entity';
import { ProductImage } from './entities/product-image.entity';

@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,
    private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly filesService: FilesService,
  ) {}

  /**
   * Find all products
   */
  async findAll(): Promise<Product[]> {
    return this.productRepository.find({
      relations: ['brand', 'category', 'subCategory', 'images'],
      order: {
        createdAt: 'DESC',
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Find product by ID
   */
  async findById(id: number): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { id },
      relations: ['brand', 'category', 'subCategory', 'images'],
      order: {
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Find product by slug
   */
  async findBySlug(slug: string): Promise<Product | null> {
    return this.productRepository.findOne({
      where: { slug },
      relations: ['brand', 'category', 'subCategory', 'images'],
      order: {
        images: {
          position: 'ASC',
        },
      },
    });
  }

  /**
   * Create a new product
   */
  async create(productData: ProductDto): Promise<Product> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Prepare product entity
      const product = this.productRepository.create({
        title: productData.title,
        description: productData.description || '',
        characteristics: productData.characteristics || '',
        points: productData.points || '',
        price: productData.price,
        slug: productData.slug,
        isActive: true, // Default to active for new products
        brandId: productData.brandId,
        categoryId: productData.categoryId,
        subCategoryId: productData.subCategoryId,
      });

      const savedProduct = await queryRunner.manager.save(product);

      // Handle images if provided
      if (productData.images && productData.images.length > 0) {
        const productImages = productData.images.map((imageUrl, index) => {
          const cleanUrl = imageUrl.replace(`${domain}/`, '');
          return this.productImageRepository.create({
            url: cleanUrl,
            position: index + 1,
            productId: savedProduct.id,
          });
        });

        await queryRunner.manager.save(productImages);
        savedProduct.images = productImages;
      }

      await queryRunner.commitTransaction();
      return savedProduct;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update a product
   */
  async update(id: number, updateData: ProductDto): Promise<Product | null> {
    const domain = this.configService.get('SELECTEL_DOMAIN_IMAGE');
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Find existing product
      const product = await queryRunner.manager.findOne(Product, {
        where: { id },
        relations: ['images'],
      });

      if (!product) {
        return null;
      }

      // Update product fields
      if (updateData.title !== undefined) product.title = updateData.title;
      if (updateData.description !== undefined)
        product.description = updateData.description;
      if (updateData.characteristics !== undefined)
        product.characteristics = updateData.characteristics;
      if (updateData.points !== undefined) product.points = updateData.points;
      if (updateData.price !== undefined) product.price = updateData.price;
      if (updateData.slug !== undefined) product.slug = updateData.slug;
      // isActive is not part of DTO, it's controlled separately via updateStatus method
      if (updateData.brandId !== undefined)
        product.brandId = updateData.brandId;
      if (updateData.categoryId !== undefined)
        product.categoryId = updateData.categoryId;
      if (updateData.subCategoryId !== undefined)
        product.subCategoryId = updateData.subCategoryId;

      await queryRunner.manager.save(product);

      // Handle images update
      if (updateData.images !== undefined) {
        const currentImages = product.images || [];
        const currentUrls = currentImages.map((img) => img.url);

        const targetImages =
          updateData.images === null ? [] : updateData.images || [];
        const cleanTarget = targetImages.map((url) =>
          url.replace(`${domain}/`, ''),
        );

        // Find images to add and remove
        const toAdd = cleanTarget.filter((url) => !currentUrls.includes(url));
        const toRemove = currentUrls.filter(
          (url) => !cleanTarget.includes(url),
        );

        // Remove old images
        if (toRemove.length > 0) {
          // Delete from database
          await queryRunner.manager
            .createQueryBuilder()
            .delete()
            .from(ProductImage)
            .where('productId = :id', { id })
            .andWhere('url IN (:...urls)', { urls: toRemove })
            .execute();

          // Delete files from storage
          for (const url of toRemove) {
            const fileKey = url.split('/').pop();
            if (fileKey) {
              await this.filesService.deleteFile(fileKey);
            }
          }
        }

        // Add new images
        if (toAdd.length > 0) {
          const newImages = toAdd.map((url, index) =>
            this.productImageRepository.create({
              url,
              position: currentImages.length + index + 1,
              productId: id,
            }),
          );
          await queryRunner.manager.save(newImages);
        }

        // Update positions
        const allImages = await queryRunner.manager.find(ProductImage, {
          where: { productId: id },
        });

        for (let i = 0; i < cleanTarget.length; i++) {
          const image = allImages.find((img) => img.url === cleanTarget[i]);
          if (image) {
            image.position = i + 1;
            await queryRunner.manager.save(image);
          }
        }

        // Reload images
        product.images = await queryRunner.manager.find(ProductImage, {
          where: { productId: id },
          order: { position: 'ASC' },
        });
      }

      await queryRunner.commitTransaction();

      // Return with all relations
      return this.findById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Delete a product
   */
  async delete(id: number): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Find product with images
      const product = await queryRunner.manager.findOne(Product, {
        where: { id },
        relations: ['images'],
      });

      if (!product) {
        return false;
      }

      // Delete image files from storage
      if (product.images) {
        for (const image of product.images) {
          const fileKey = image.url.split('/').pop();
          if (fileKey) {
            await this.filesService.deleteFile(fileKey);
          }
        }
      }

      // Delete product (cascade will handle images)
      await queryRunner.manager.remove(product);

      await queryRunner.commitTransaction();
      return true;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Update product status
   */
  async updateStatus(id: number, isActive: boolean): Promise<boolean> {
    const result = await this.productRepository.update(id, { isActive });
    return result.affected > 0;
  }

  /**
   * Bulk update products
   */
  async bulkUpdate(
    ids: number[],
    updateData: Partial<Product>,
  ): Promise<number> {
    const result = await this.productRepository
      .createQueryBuilder()
      .update(Product)
      .set(updateData)
      .whereInIds(ids)
      .execute();

    return result.affected || 0;
  }

  /**
   * Check if product exists
   */
  async exists(id: number): Promise<boolean> {
    const count = await this.productRepository.count({ where: { id } });
    return count > 0;
  }
}

export default ProductsRepository;

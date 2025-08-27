import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from '../products.service';
import ProductsRepository from '../products.repository';
import { ProductsQueryRepository } from '../products-query.repository';
import { ProductDto } from '../dto/product.dto';
import { Product } from '../entities/product.entity';

describe('ProductsService', () => {
  let service: ProductsService;
  let productsRepository: ProductsRepository;
  let productsQueryRepository: ProductsQueryRepository;

  const mockProduct: Product = {
    id: 1,
    title: 'Test Product',
    description: 'Test Description',
    characteristics: 'Test Characteristics',
    points: 'Test Points',
    price: 100,
    slug: 'test-product',
    isActive: true,
    brandId: 1,
    categoryId: 1,
    subCategoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    brand: null,
    category: null,
    subCategory: null,
    images: [],
  };

  const mockProductWithDetails = {
    ...mockProduct,
    brand: { id: 1, title: 'Test Brand' },
    category: { id: 1, title: 'Test Category', image: 'cat.jpg' },
    subCategory: { id: 1, title: 'Test SubCategory', slug: 'test-sub' },
    images: ['image1.jpg', 'image2.jpg'],
  };

  const mockProductsRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    updateStatus: jest.fn(),
    bulkUpdate: jest.fn(),
    exists: jest.fn(),
  };

  const mockProductsQueryRepository = {
    findWithFilters: jest.fn(),
    searchProducts: jest.fn(),
    findBySlugWithDetails: jest.fn(),
    findByIdWithDetails: jest.fn(),
    findByCategory: jest.fn(),
    findByBrand: jest.fn(),
    getFeaturedProducts: jest.fn(),
    checkSlugExists: jest.fn(),
    countByFilters: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: ProductsRepository,
          useValue: mockProductsRepository,
        },
        {
          provide: ProductsQueryRepository,
          useValue: mockProductsQueryRepository,
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    productsRepository = module.get<ProductsRepository>(ProductsRepository);
    productsQueryRepository = module.get<ProductsQueryRepository>(
      ProductsQueryRepository,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProducts', () => {
    it('should return filtered products', async () => {
      const mockResult = {
        items: [mockProductWithDetails],
        totalCount: 10,
        hasNext: true,
      };
      mockProductsQueryRepository.findWithFilters.mockResolvedValue(mockResult);

      const result = await service.getProducts(
        1,
        ['sub1', 'sub2'],
        10,
        100,
        'price',
        'ASC',
        1,
      );

      expect(result).toEqual({
        items: [mockProductWithDetails],
        totalCount: 10,
        next: 2,
      });
      expect(productsQueryRepository.findWithFilters).toHaveBeenCalledWith({
        categoryId: 1,
        subCategoryIds: ['sub1', 'sub2'],
        priceMin: 10,
        priceMax: 100,
        orderBy: 'price',
        sort: 'ASC',
        page: 1,
        limit: 12,
      });
    });

    it('should return search results when search query provided', async () => {
      const mockSearchResults = [mockProductWithDetails];
      mockProductsQueryRepository.searchProducts.mockResolvedValue(
        mockSearchResults,
      );

      const result = await service.getProducts(
        undefined,
        undefined,
        undefined,
        undefined,
        'id',
        'DESC',
        1,
        'test search',
      );

      expect(result).toEqual({
        items: mockSearchResults,
        totalCount: 1,
        next: null,
      });
      expect(productsQueryRepository.searchProducts).toHaveBeenCalledWith(
        'test search',
      );
    });

    it('should return null for next when no more pages', async () => {
      const mockResult = {
        items: [mockProductWithDetails],
        totalCount: 5,
        hasNext: false,
      };
      mockProductsQueryRepository.findWithFilters.mockResolvedValue(mockResult);

      const result = await service.getProducts();

      expect(result.next).toBeNull();
    });
  });

  describe('getProductById', () => {
    it('should return product by id', async () => {
      mockProductsQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockProductWithDetails,
      );

      const result = await service.getProductById(1);

      expect(result).toEqual(mockProductWithDetails);
      expect(productsQueryRepository.findByIdWithDetails).toHaveBeenCalledWith(
        1,
      );
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductsQueryRepository.findByIdWithDetails.mockResolvedValue(null);

      await expect(service.getProductById(999)).rejects.toThrow(
        new NotFoundException('Product with ID 999 not found'),
      );
    });
  });

  describe('getProductBySlug', () => {
    it('should return product by slug', async () => {
      mockProductsQueryRepository.findBySlugWithDetails.mockResolvedValue(
        mockProductWithDetails,
      );

      const result = await service.getProductBySlug('test-product');

      expect(result).toEqual(mockProductWithDetails);
      expect(productsQueryRepository.findBySlugWithDetails).toHaveBeenCalledWith(
        'test-product',
      );
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductsQueryRepository.findBySlugWithDetails.mockResolvedValue(null);

      await expect(service.getProductBySlug('non-existent')).rejects.toThrow(
        new NotFoundException('Product with slug "non-existent" not found'),
      );
    });
  });

  describe('createProduct', () => {
    it('should create a product', async () => {
      const createDto: ProductDto = {
        title: 'New Product',
        description: 'Description',
        characteristics: 'Characteristics',
        points: 'Points',
        shortDescription: 'Short desc',
        price: 200,
        slug: 'new-product',
        brandId: 1,
        categoryId: 1,
        subCategoryId: 1,
        images: ['image1.jpg'],
      };

      mockProductsRepository.create.mockResolvedValue(mockProduct);

      const result = await service.createProduct(createDto);

      expect(result).toEqual(mockProduct);
      expect(productsRepository.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('updateProduct', () => {
    it('should update a product', async () => {
      const updateDto: ProductDto = {
        title: 'Updated Product',
        description: 'Updated Description',
        characteristics: 'Updated Characteristics',
        points: 'Updated Points',
        shortDescription: 'Updated Short',
        price: 150,
        slug: 'updated-product',
        brandId: 2,
        categoryId: 2,
        subCategoryId: 2,
      };

      mockProductsRepository.update.mockResolvedValue(mockProduct);

      const result = await service.updateProduct(1, updateDto);

      expect(result).toEqual(mockProduct);
      expect(productsRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when product not found', async () => {
      const updateDto: ProductDto = {
        title: 'Updated Product',
        description: 'Description',
        characteristics: 'Characteristics',
        points: 'Points',
        shortDescription: 'Short',
        price: 100,
        slug: 'updated-slug',
        brandId: 1,
        categoryId: 1,
        subCategoryId: 1,
      };

      mockProductsRepository.update.mockResolvedValue(null);

      await expect(service.updateProduct(999, updateDto)).rejects.toThrow(
        new NotFoundException('Product with ID 999 not found'),
      );
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product', async () => {
      mockProductsRepository.delete.mockResolvedValue(true);

      await service.deleteProduct(1);

      expect(productsRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductsRepository.delete.mockResolvedValue(false);

      await expect(service.deleteProduct(999)).rejects.toThrow(
        new NotFoundException('Product with ID 999 not found'),
      );
    });
  });

  describe('updateProductStatus', () => {
    it('should update product status', async () => {
      mockProductsRepository.updateStatus.mockResolvedValue(true);

      const result = await service.updateProductStatus(1, false);

      expect(result).toEqual({ success: true });
      expect(productsRepository.updateStatus).toHaveBeenCalledWith(1, false);
    });

    it('should throw NotFoundException when product not found', async () => {
      mockProductsRepository.updateStatus.mockResolvedValue(false);

      await expect(service.updateProductStatus(999, true)).rejects.toThrow(
        new NotFoundException('Product with ID 999 not found'),
      );
    });
  });

  describe('getProductsByCategory', () => {
    it('should return products by category', async () => {
      const mockProducts = [mockProductWithDetails];
      mockProductsQueryRepository.findByCategory.mockResolvedValue(mockProducts);

      const result = await service.getProductsByCategory(1, 5);

      expect(result).toEqual(mockProducts);
      expect(productsQueryRepository.findByCategory).toHaveBeenCalledWith(1, 5);
    });
  });

  describe('getProductsByBrand', () => {
    it('should return products by brand', async () => {
      const mockProducts = [mockProductWithDetails];
      mockProductsQueryRepository.findByBrand.mockResolvedValue(mockProducts);

      const result = await service.getProductsByBrand(1, 5);

      expect(result).toEqual(mockProducts);
      expect(productsQueryRepository.findByBrand).toHaveBeenCalledWith(1, 5);
    });
  });

  describe('getFeaturedProducts', () => {
    it('should return featured products', async () => {
      const mockProducts = [mockProductWithDetails];
      mockProductsQueryRepository.getFeaturedProducts.mockResolvedValue(
        mockProducts,
      );

      const result = await service.getFeaturedProducts(8);

      expect(result).toEqual(mockProducts);
      expect(productsQueryRepository.getFeaturedProducts).toHaveBeenCalledWith(8);
    });
  });

  describe('searchProducts', () => {
    it('should search products', async () => {
      const mockProducts = [mockProductWithDetails];
      mockProductsQueryRepository.searchProducts.mockResolvedValue(mockProducts);

      const result = await service.searchProducts('test');

      expect(result).toEqual(mockProducts);
      expect(productsQueryRepository.searchProducts).toHaveBeenCalledWith('test');
    });
  });

  describe('isSlugAvailable', () => {
    it('should return true when slug is available', async () => {
      mockProductsQueryRepository.checkSlugExists.mockResolvedValue(false);

      const result = await service.isSlugAvailable('new-slug');

      expect(result).toBe(true);
      expect(productsQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'new-slug',
        undefined,
      );
    });

    it('should return false when slug exists', async () => {
      mockProductsQueryRepository.checkSlugExists.mockResolvedValue(true);

      const result = await service.isSlugAvailable('existing-slug');

      expect(result).toBe(false);
    });
  });

  describe('checkProductExists', () => {
    it('should check if product exists', async () => {
      mockProductsRepository.exists.mockResolvedValue(true);

      const result = await service.checkProductExists(1);

      expect(result).toBe(true);
      expect(productsRepository.exists).toHaveBeenCalledWith(1);
    });
  });
});
import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import ProductsController from '../products.controller';
import { ProductsService } from '../products.service';
import { ProductDto } from '../dto/product.dto';
import { JwtAuthGuard } from '../../authentication/jwt-authentication.guard';
import { ORDER } from '../../../utils/orderParams';

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: ProductsService;

  const mockProduct = {
    id: 1,
    title: 'Test Product',
    description: 'Test Description',
    characteristics: 'Test Characteristics',
    points: 'Test Points',
    shortDescription: 'Short Description',
    price: 100,
    slug: 'test-product',
    isActive: true,
    brandId: 1,
    categoryId: 1,
    subCategoryId: 1,
    brand: { id: 1, title: 'Test Brand' },
    category: { id: 1, title: 'Test Category', image: 'cat.jpg' },
    subCategory: { id: 1, title: 'Test SubCategory', slug: 'test-sub' },
    images: ['image1.jpg', 'image2.jpg'],
  };

  const mockProductsService = {
    getProducts: jest.fn(),
    getProductById: jest.fn(),
    getProductBySlug: jest.fn(),
    createProduct: jest.fn(),
    updateProduct: jest.fn(),
    deleteProduct: jest.fn(),
    updateProductStatus: jest.fn(),
    getProductsByCategory: jest.fn(),
    getProductsByBrand: jest.fn(),
    getFeaturedProducts: jest.fn(),
    searchProducts: jest.fn(),
    isSlugAvailable: jest.fn(),
    checkProductExists: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: ProductsService,
          useValue: mockProductsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<ProductsController>(ProductsController);
    service = module.get<ProductsService>(ProductsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /products', () => {
    it('should return filtered products with pagination', async () => {
      const mockResult = {
        items: [mockProduct],
        totalCount: 10,
        next: 2,
      };
      mockProductsService.getProducts.mockResolvedValue(mockResult);

      const result = await controller.getProducts(
        { categoryId: 1 },
        ['sub1', 'sub2'],
        { priceMin: 10, priceMax: 100 },
        { search: 'test' },
        { next: 1 },
        { orderBy: 'price', sort: ORDER.ASC },
      );

      expect(result).toEqual(mockResult);
      expect(service.getProducts).toHaveBeenCalledWith(
        1,
        ['sub1', 'sub2'],
        10,
        100,
        'price',
        ORDER.ASC,
        1,
        'test',
      );
    });

    it('should handle empty subcategory slugs', async () => {
      const mockResult = {
        items: [mockProduct],
        totalCount: 5,
        next: null as number | null,
      };
      mockProductsService.getProducts.mockResolvedValue(mockResult);

      const result = await controller.getProducts(
        { categoryId: 2 },
        undefined,
        { priceMin: undefined, priceMax: undefined },
        { search: undefined },
        { next: undefined },
        { orderBy: 'id', sort: ORDER.DESC },
      );

      expect(result).toEqual(mockResult);
      expect(service.getProducts).toHaveBeenCalledWith(
        2,
        undefined,
        undefined,
        undefined,
        'id',
        ORDER.DESC,
        undefined,
        undefined,
      );
    });
  });

  describe('GET /products/id/:id', () => {
    it('should return a product by id', async () => {
      mockProductsService.getProductById.mockResolvedValue(mockProduct);

      const result = await controller.getProductById(1);

      expect(result).toEqual(mockProduct);
      expect(service.getProductById).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /products/slug/:slug', () => {
    it('should return a product by slug', async () => {
      mockProductsService.getProductBySlug.mockResolvedValue(mockProduct);

      const result = await controller.getProductBySlug('test-product');

      expect(result).toEqual(mockProduct);
      expect(service.getProductBySlug).toHaveBeenCalledWith('test-product');
    });
  });

  describe('PUT /products/:id', () => {
    const updateDto: ProductDto = {
      title: 'Updated Product',
      description: 'Updated Description',
      characteristics: 'Updated Characteristics',
      points: 'Updated Points',
      shortDescription: 'Updated Short',
      price: 150,
      slug: 'updated-product',
      brandId: 1,
      categoryId: 1,
      subCategoryId: 1,
      images: ['image1.jpg'],
    };

    it('should update a product', async () => {
      mockProductsService.updateProduct.mockResolvedValue(mockProduct);

      const result = await controller.updateProduct(1, updateDto);

      expect(result).toEqual(mockProduct);
      expect(service.updateProduct).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('POST /products', () => {
    const createDto: ProductDto = {
      title: 'New Product',
      description: 'New Description',
      characteristics: 'New Characteristics',
      points: 'New Points',
      shortDescription: 'New Short',
      price: 200,
      slug: 'new-product',
      brandId: 1,
      categoryId: 1,
      subCategoryId: 1,
      images: ['image1.jpg'],
    };

    it('should create a new product', async () => {
      mockProductsService.createProduct.mockResolvedValue(mockProduct);

      const result = await controller.createProduct(createDto);

      expect(result).toEqual(mockProduct);
      expect(service.createProduct).toHaveBeenCalledWith(createDto);
    });
  });

  describe('DELETE /products/:id', () => {
    it('should delete a product', async () => {
      mockProductsService.deleteProduct.mockResolvedValue(undefined);

      await controller.deleteSubCategory(1);

      expect(service.deleteProduct).toHaveBeenCalledWith(1);
    });
  });
});
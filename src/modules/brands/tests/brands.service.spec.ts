import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { BrandsService } from '../brands.service';
import { BrandsRepository } from '../brands.repository';
import { BrandsQueryRepository } from '../brands-query.repository';
import { Brand } from '../entities/brand.entity';
import BrandDto from '../brand.dto';

describe('BrandsService', () => {
  let service: BrandsService;
  let brandsRepository: BrandsRepository;
  let brandsQueryRepository: BrandsQueryRepository;

  const mockBrand: Brand = {
    id: 1,
    title: 'Test Brand',
    createdAt: new Date(),
    updatedAt: new Date(),
    products: [],
  };

  const mockBrandsRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findByTitle: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockBrandsQueryRepository = {
    findAllWithProductCount: jest.fn(),
    getBrandStats: jest.fn(),
    search: jest.fn(),
    findPaginated: jest.fn(),
    countProducts: jest.fn(),
    findPopularBrands: jest.fn(),
    checkExistence: jest.fn(),
    checkTitleExists: jest.fn(),
    checkDependencies: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrandsService,
        {
          provide: BrandsRepository,
          useValue: mockBrandsRepository,
        },
        {
          provide: BrandsQueryRepository,
          useValue: mockBrandsQueryRepository,
        },
      ],
    }).compile();

    service = module.get<BrandsService>(BrandsService);
    brandsRepository = module.get<BrandsRepository>(BrandsRepository);
    brandsQueryRepository = module.get<BrandsQueryRepository>(
      BrandsQueryRepository,
    );

    // Reset all mocks
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getBrands', () => {
    it('should return an array of brands', async () => {
      const mockBrands = [mockBrand];
      mockBrandsRepository.findAll.mockResolvedValue(mockBrands);

      const result = await service.getBrands();

      expect(result).toEqual(mockBrands);
      expect(brandsRepository.findAll).toHaveBeenCalled();
    });
  });

  describe('getBrandById', () => {
    it('should return a brand by id', async () => {
      mockBrandsRepository.findById.mockResolvedValue(mockBrand);

      const result = await service.getBrandById(1);

      expect(result).toEqual(mockBrand);
      expect(brandsRepository.findById).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockBrandsRepository.findById.mockResolvedValue(null);

      await expect(service.getBrandById(999)).rejects.toThrow(
        new NotFoundException('Brand with ID 999 not found'),
      );
    });
  });

  describe('getBrandByTitle', () => {
    it('should return a brand by title', async () => {
      mockBrandsRepository.findByTitle.mockResolvedValue(mockBrand);

      const result = await service.getBrandByTitle('Test Brand');

      expect(result).toEqual(mockBrand);
      expect(brandsRepository.findByTitle).toHaveBeenCalledWith('Test Brand');
    });

    it('should return null when brand not found', async () => {
      mockBrandsRepository.findByTitle.mockResolvedValue(null);

      const result = await service.getBrandByTitle('Non-existent');

      expect(result).toBeNull();
    });
  });

  describe('createBrand', () => {
    it('should create a new brand', async () => {
      const createDto: BrandDto = { title: 'New Brand' };
      mockBrandsRepository.create.mockResolvedValue(mockBrand);

      const result = await service.createBrand(createDto);

      expect(result).toEqual(mockBrand);
      expect(brandsRepository.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('updateBrand', () => {
    it('should update an existing brand', async () => {
      const updateDto: BrandDto = { title: 'Updated Brand' };
      mockBrandsRepository.update.mockResolvedValue(mockBrand);

      const result = await service.updateBrand(1, updateDto);

      expect(result).toEqual(mockBrand);
      expect(brandsRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when brand not found', async () => {
      const updateDto: BrandDto = { title: 'Updated Brand' };
      mockBrandsRepository.update.mockResolvedValue(null);

      await expect(service.updateBrand(999, updateDto)).rejects.toThrow(
        new NotFoundException('Brand with ID 999 not found'),
      );
    });
  });

  describe('deleteBrand', () => {
    it('should delete a brand', async () => {
      mockBrandsRepository.delete.mockResolvedValue(true);

      await service.deleteBrand(1);

      expect(brandsRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockBrandsRepository.delete.mockResolvedValue(false);

      await expect(service.deleteBrand(999)).rejects.toThrow(
        new NotFoundException('Brand with ID 999 not found'),
      );
    });
  });

  describe('getBrandsWithProductCount', () => {
    it('should return brands with product count', async () => {
      const mockBrandsWithCount = [{ ...mockBrand, product_count: 5 }];
      mockBrandsQueryRepository.findAllWithProductCount.mockResolvedValue(
        mockBrandsWithCount,
      );

      const result = await service.getBrandsWithProductCount();

      expect(result).toEqual(mockBrandsWithCount);
      expect(brandsQueryRepository.findAllWithProductCount).toHaveBeenCalled();
    });
  });

  describe('getBrandWithStats', () => {
    it('should return brand with statistics', async () => {
      const mockStats = {
        total_products: 10,
        active_products: 8,
      };
      mockBrandsRepository.findById.mockResolvedValue(mockBrand);
      mockBrandsQueryRepository.getBrandStats.mockResolvedValue(mockStats);

      const result = await service.getBrandWithStats(1);

      expect(result).toEqual({
        brand: mockBrand,
        ...mockStats,
      });
      expect(brandsRepository.findById).toHaveBeenCalledWith(1);
      expect(brandsQueryRepository.getBrandStats).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when brand not found', async () => {
      mockBrandsRepository.findById.mockResolvedValue(null);

      await expect(service.getBrandWithStats(999)).rejects.toThrow(
        new NotFoundException('Brand with ID 999 not found'),
      );
    });
  });

  describe('searchBrands', () => {
    it('should return all brands when search term is empty', async () => {
      const mockBrands = [mockBrand];
      mockBrandsRepository.findAll.mockResolvedValue(mockBrands);

      const result = await service.searchBrands('');

      expect(result).toEqual(mockBrands);
      expect(brandsRepository.findAll).toHaveBeenCalled();
    });

    it('should search brands with search term', async () => {
      const mockBrands = [mockBrand];
      mockBrandsQueryRepository.search.mockResolvedValue(mockBrands);

      const result = await service.searchBrands('test');

      expect(result).toEqual(mockBrands);
      expect(brandsQueryRepository.search).toHaveBeenCalledWith('test');
    });
  });

  describe('getBrandsPaginated', () => {
    it('should return paginated brands', async () => {
      const mockPaginated = {
        data: [mockBrand],
        total: 1,
        page: 1,
        totalPages: 1,
      };
      mockBrandsQueryRepository.findPaginated.mockResolvedValue(mockPaginated);

      const result = await service.getBrandsPaginated(1, 10, 'test');

      expect(result).toEqual(mockPaginated);
      expect(brandsQueryRepository.findPaginated).toHaveBeenCalledWith(
        1,
        10,
        'test',
      );
    });
  });

  describe('getProductCount', () => {
    it('should return product count for a brand', async () => {
      mockBrandsQueryRepository.countProducts.mockResolvedValue(5);

      const result = await service.getProductCount(1);

      expect(result).toBe(5);
      expect(brandsQueryRepository.countProducts).toHaveBeenCalledWith(1);
    });
  });

  describe('getPopularBrands', () => {
    it('should return popular brands', async () => {
      const mockPopularBrands = [{ ...mockBrand, product_count: 10 }];
      mockBrandsQueryRepository.findPopularBrands.mockResolvedValue(
        mockPopularBrands,
      );

      const result = await service.getPopularBrands(5);

      expect(result).toEqual(mockPopularBrands);
      expect(brandsQueryRepository.findPopularBrands).toHaveBeenCalledWith(5);
    });
  });

  describe('isTitleAvailable', () => {
    it('should return true when title is available', async () => {
      mockBrandsRepository.findByTitle.mockResolvedValue(null);

      const result = await service.isTitleAvailable('New Brand');

      expect(result).toBe(true);
      expect(brandsRepository.findByTitle).toHaveBeenCalledWith('New Brand');
    });

    it('should return false when title exists', async () => {
      mockBrandsRepository.findByTitle.mockResolvedValue(mockBrand);

      const result = await service.isTitleAvailable('Test Brand');

      expect(result).toBe(false);
    });

    it('should return true when title exists but id is excluded', async () => {
      mockBrandsRepository.findByTitle.mockResolvedValue(mockBrand);

      const result = await service.isTitleAvailable('Test Brand', 1);

      expect(result).toBe(true);
    });
  });

  describe('checkCanDelete', () => {
    it('should return true when brand can be deleted', async () => {
      mockBrandsRepository.findById.mockResolvedValue(mockBrand);
      mockBrandsQueryRepository.checkDependencies.mockResolvedValue({
        totalProducts: 0,
        activeProducts: 0,
      });

      const result = await service.checkCanDelete(1);

      expect(result).toEqual({
        canDelete: true,
        brand: mockBrand,
        dependencies: {
          totalProducts: 0,
          activeProducts: 0,
        },
      });
    });

    it('should return false when brand has active products', async () => {
      mockBrandsRepository.findById.mockResolvedValue(mockBrand);
      mockBrandsQueryRepository.checkDependencies.mockResolvedValue({
        totalProducts: 5,
        activeProducts: 3,
      });

      const result = await service.checkCanDelete(1);

      expect(result).toEqual({
        canDelete: false,
        brand: mockBrand,
        dependencies: {
          totalProducts: 5,
          activeProducts: 3,
        },
      });
    });
  });
});

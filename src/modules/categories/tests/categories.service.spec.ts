import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { CategoriesService } from '../categories.service';
import { CategoriesRepository } from '../categories.repository';
import { CategoriesQueryRepository } from '../categories-query.repository';
import { Category } from '../entities/category.entity';
import CategoryDto from '../category.dto';
import { CategoryWithDetailsData } from '../categories.types';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let categoriesRepository: CategoriesRepository;
  let categoriesQueryRepository: CategoriesQueryRepository;

  const mockCategory: Category = {
    id: 1,
    title: 'Test Category',
    image: 'test.jpg',
    slug: 'test-category',
    createdAt: new Date(),
    updatedAt: new Date(),
    products: [],
    subCategories: [],
  };

  const mockCategoryWithDetails: CategoryWithDetailsData = {
    id: 1,
    title: 'Test Category',
    image: 'https://example.com/test.jpg',
    slug: 'test-category',
    subCategories: [
      {
        id: 1,
        title: 'Sub Category',
        description: 'Test description',
        slug: 'sub-category',
        categoryId: 1,
        image: 'sub.jpg',
      },
    ],
    totalProductsCount: 5,
  };

  const mockCategoriesRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findBySlug: jest.fn(),
    findByTitle: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  const mockCategoriesQueryRepository = {
    findAllWithDetails: jest.fn(),
    findByIdWithDetails: jest.fn(),
    findBySlugWithDetails: jest.fn(),
    checkSlugExists: jest.fn(),
    getCategoryStats: jest.fn(),
    search: jest.fn(),
    findPaginated: jest.fn(),
    findAllWithCounts: jest.fn(),
    findPopularCategories: jest.fn(),
    checkDependencies: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: CategoriesRepository,
          useValue: mockCategoriesRepository,
        },
        {
          provide: CategoriesQueryRepository,
          useValue: mockCategoriesQueryRepository,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
    categoriesRepository =
      module.get<CategoriesRepository>(CategoriesRepository);
    categoriesQueryRepository = module.get<CategoriesQueryRepository>(
      CategoriesQueryRepository,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCategories', () => {
    it('should return all categories with details', async () => {
      const mockCategories = [mockCategoryWithDetails];
      mockCategoriesQueryRepository.findAllWithDetails.mockResolvedValue(
        mockCategories,
      );

      const result = await service.getCategories();

      expect(result).toEqual(mockCategories);
      expect(categoriesQueryRepository.findAllWithDetails).toHaveBeenCalled();
    });
  });

  describe('getCategoryById', () => {
    it('should return a category by id', async () => {
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await service.getCategoryById(1);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(
        categoriesQueryRepository.findByIdWithDetails,
      ).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when category not found', async () => {
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        undefined,
      );

      await expect(service.getCategoryById(999)).rejects.toThrow(
        new NotFoundException('Category with ID 999 not found'),
      );
    });
  });

  describe('getCategoryBySlug', () => {
    it('should return a category by slug', async () => {
      mockCategoriesQueryRepository.findBySlugWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await service.getCategoryBySlug('test-category');

      expect(result).toEqual(mockCategoryWithDetails);
      expect(
        categoriesQueryRepository.findBySlugWithDetails,
      ).toHaveBeenCalledWith('test-category');
    });

    it('should throw NotFoundException when category not found', async () => {
      mockCategoriesQueryRepository.findBySlugWithDetails.mockResolvedValue(
        undefined,
      );

      await expect(service.getCategoryBySlug('non-existent')).rejects.toThrow(
        new NotFoundException('Category with slug "non-existent" not found'),
      );
    });
  });

  describe('createCategory', () => {
    const createDto: CategoryDto = {
      title: 'New Category',
      image: 'new.jpg',
      slug: 'new-category',
    };

    it('should create a new category when slug is available', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockCategoriesRepository.create.mockResolvedValue(mockCategory);
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await service.createCategory(createDto);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(categoriesQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'new-category',
      );
      expect(categoriesRepository.create).toHaveBeenCalledWith(createDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.createCategory(createDto)).rejects.toThrow(
        new ConflictException(
          'Category with slug "new-category" already exists',
        ),
      );

      expect(categoriesRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateCategory', () => {
    const updateDto: CategoryDto = {
      title: 'Updated Category',
      image: 'updated.jpg',
      slug: 'updated-category',
    };

    it('should update an existing category when slug is available', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockCategoriesRepository.update.mockResolvedValue(mockCategory);
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await service.updateCategory(1, updateDto);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(categoriesQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'updated-category',
        1,
      );
      expect(categoriesRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.updateCategory(1, updateDto)).rejects.toThrow(
        new ConflictException(
          'Category with slug "updated-category" already exists',
        ),
      );

      expect(categoriesRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when category not found', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockCategoriesRepository.update.mockResolvedValue(null);

      await expect(service.updateCategory(999, updateDto)).rejects.toThrow(
        new NotFoundException('Category with ID 999 not found'),
      );
    });
  });

  describe('deleteCategory', () => {
    it('should delete a category', async () => {
      mockCategoriesRepository.delete.mockResolvedValue(true);

      await service.deleteCategory(1);

      expect(categoriesRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when category not found', async () => {
      mockCategoriesRepository.delete.mockResolvedValue(false);

      await expect(service.deleteCategory(999)).rejects.toThrow(
        new NotFoundException('Category with ID 999 not found'),
      );
    });
  });

  describe('getCategoryWithStats', () => {
    it('should return category with statistics', async () => {
      const mockStats = {
        total_products: 10,
        active_products: 8,
        total_subcategories: 3,
      };
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );
      mockCategoriesQueryRepository.getCategoryStats.mockResolvedValue(
        mockStats,
      );

      const result = await service.getCategoryWithStats(1);

      expect(result).toEqual({
        category: mockCategoryWithDetails,
        ...mockStats,
      });
      expect(categoriesQueryRepository.getCategoryStats).toHaveBeenCalledWith(
        1,
      );
    });
  });

  describe('searchCategories', () => {
    it('should return all categories when search term is empty', async () => {
      const mockCategories = [mockCategory];
      mockCategoriesRepository.findAll.mockResolvedValue(mockCategories);

      const result = await service.searchCategories('');

      expect(result).toEqual(mockCategories);
      expect(categoriesRepository.findAll).toHaveBeenCalled();
    });

    it('should search categories with search term', async () => {
      const mockCategories = [mockCategory];
      mockCategoriesQueryRepository.search.mockResolvedValue(mockCategories);

      const result = await service.searchCategories('test');

      expect(result).toEqual(mockCategories);
      expect(categoriesQueryRepository.search).toHaveBeenCalledWith('test');
    });
  });

  describe('getCategoriesPaginated', () => {
    it('should return paginated categories', async () => {
      const mockPaginated = {
        data: [mockCategory],
        total: 1,
        page: 1,
        totalPages: 1,
      };
      mockCategoriesQueryRepository.findPaginated.mockResolvedValue(
        mockPaginated,
      );

      const result = await service.getCategoriesPaginated(1, 10, 'test');

      expect(result).toEqual(mockPaginated);
      expect(categoriesQueryRepository.findPaginated).toHaveBeenCalledWith(
        1,
        10,
        'test',
      );
    });
  });

  describe('getPopularCategories', () => {
    it('should return popular categories', async () => {
      const mockPopular = [{ ...mockCategory, product_count: 10 }];
      mockCategoriesQueryRepository.findPopularCategories.mockResolvedValue(
        mockPopular,
      );

      const result = await service.getPopularCategories(5);

      expect(result).toEqual(mockPopular);
      expect(
        categoriesQueryRepository.findPopularCategories,
      ).toHaveBeenCalledWith(5);
    });
  });

  describe('checkCanDelete', () => {
    it('should return true when category can be deleted', async () => {
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );
      mockCategoriesQueryRepository.checkDependencies.mockResolvedValue({
        totalProducts: 0,
        activeProducts: 0,
        totalSubCategories: 0,
      });

      const result = await service.checkCanDelete(1);

      expect(result).toEqual({
        canDelete: true,
        category: mockCategoryWithDetails,
        dependencies: {
          totalProducts: 0,
          activeProducts: 0,
          totalSubCategories: 0,
        },
      });
    });

    it('should return false when category has dependencies', async () => {
      mockCategoriesQueryRepository.findByIdWithDetails.mockResolvedValue(
        mockCategoryWithDetails,
      );
      mockCategoriesQueryRepository.checkDependencies.mockResolvedValue({
        totalProducts: 5,
        activeProducts: 3,
        totalSubCategories: 2,
      });

      const result = await service.checkCanDelete(1);

      expect(result).toEqual({
        canDelete: false,
        category: mockCategoryWithDetails,
        dependencies: {
          totalProducts: 5,
          activeProducts: 3,
          totalSubCategories: 2,
        },
      });
    });
  });

  describe('isTitleAvailable', () => {
    it('should return true when title is available', async () => {
      mockCategoriesRepository.findByTitle.mockResolvedValue(null);

      const result = await service.isTitleAvailable('New Category');

      expect(result).toBe(true);
      expect(categoriesRepository.findByTitle).toHaveBeenCalledWith(
        'New Category',
      );
    });

    it('should return false when title exists', async () => {
      mockCategoriesRepository.findByTitle.mockResolvedValue(mockCategory);

      const result = await service.isTitleAvailable('Test Category');

      expect(result).toBe(false);
    });

    it('should return true when title exists but id is excluded', async () => {
      mockCategoriesRepository.findByTitle.mockResolvedValue(mockCategory);

      const result = await service.isTitleAvailable('Test Category', 1);

      expect(result).toBe(true);
    });
  });

  describe('isSlugAvailable', () => {
    it('should return true when slug is available', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(false);

      const result = await service.isSlugAvailable('new-slug');

      expect(result).toBe(true);
      expect(categoriesQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'new-slug',
        undefined,
      );
    });

    it('should return false when slug exists', async () => {
      mockCategoriesQueryRepository.checkSlugExists.mockResolvedValue(true);

      const result = await service.isSlugAvailable('existing-slug');

      expect(result).toBe(false);
    });
  });
});

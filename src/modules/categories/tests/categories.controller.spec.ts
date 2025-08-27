import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import CategoriesController from '../categories.controller';
import { CategoriesService } from '../categories.service';
import CategoryDto from '../category.dto';
import { CategoryWithDetailsData } from '../categories.types';

describe('CategoriesController', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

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

  const mockCategoriesService = {
    getCategories: jest.fn(),
    getCategoryById: jest.fn(),
    getCategoryBySlug: jest.fn(),
    createCategory: jest.fn(),
    updateCategory: jest.fn(),
    deleteCategory: jest.fn(),
    isSlugAvailable: jest.fn(),
    isTitleAvailable: jest.fn(),
    getCategoryWithStats: jest.fn(),
    getPopularCategories: jest.fn(),
    checkCanDelete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    service = module.get<CategoriesService>(CategoriesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /categories', () => {
    it('should return all categories', async () => {
      const mockCategories = [mockCategoryWithDetails];
      mockCategoriesService.getCategories.mockResolvedValue(mockCategories);

      const result = await controller.getCategories();

      expect(result).toEqual(mockCategories);
      expect(service.getCategories).toHaveBeenCalled();
    });
  });

  describe('GET /categories/id/:id', () => {
    it('should return a category by id', async () => {
      mockCategoriesService.getCategoryById.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await controller.getCategoryById(1);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(service.getCategoryById).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /categories/slug/:slug', () => {
    it('should return a category by slug', async () => {
      mockCategoriesService.getCategoryBySlug.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await controller.getCategoryBySlug('test-category');

      expect(result).toEqual(mockCategoryWithDetails);
      expect(service.getCategoryBySlug).toHaveBeenCalledWith('test-category');
    });
  });

  describe('POST /categories', () => {
    const createDto: CategoryDto = {
      title: 'New Category',
      image: 'new.jpg',
      slug: 'new-category',
    };

    it('should create a new category when slug and title are available', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(true);
      mockCategoriesService.isTitleAvailable.mockResolvedValue(true);
      mockCategoriesService.createCategory.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await controller.createCategory(createDto);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(service.isSlugAvailable).toHaveBeenCalledWith('new-category');
      expect(service.isTitleAvailable).toHaveBeenCalledWith('New Category');
      expect(service.createCategory).toHaveBeenCalledWith(createDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(false);

      await expect(controller.createCategory(createDto)).rejects.toThrow(
        new ConflictException(
          'Category with slug "new-category" already exists',
        ),
      );

      expect(service.isSlugAvailable).toHaveBeenCalledWith('new-category');
      expect(service.isTitleAvailable).not.toHaveBeenCalled();
      expect(service.createCategory).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when title already exists', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(true);
      mockCategoriesService.isTitleAvailable.mockResolvedValue(false);

      await expect(controller.createCategory(createDto)).rejects.toThrow(
        new ConflictException(
          'Category with title "New Category" already exists',
        ),
      );

      expect(service.isSlugAvailable).toHaveBeenCalledWith('new-category');
      expect(service.isTitleAvailable).toHaveBeenCalledWith('New Category');
      expect(service.createCategory).not.toHaveBeenCalled();
    });
  });

  describe('PUT /categories/:id', () => {
    const updateDto: CategoryDto = {
      title: 'Updated Category',
      image: 'updated.jpg',
      slug: 'updated-category',
    };

    it('should update a category when slug and title are available', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(true);
      mockCategoriesService.isTitleAvailable.mockResolvedValue(true);
      mockCategoriesService.updateCategory.mockResolvedValue(
        mockCategoryWithDetails,
      );

      const result = await controller.updateCategory(1, updateDto);

      expect(result).toEqual(mockCategoryWithDetails);
      expect(service.isSlugAvailable).toHaveBeenCalledWith(
        'updated-category',
        1,
      );
      expect(service.isTitleAvailable).toHaveBeenCalledWith(
        'Updated Category',
        1,
      );
      expect(service.updateCategory).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(false);

      await expect(controller.updateCategory(1, updateDto)).rejects.toThrow(
        new ConflictException(
          'Category with slug "updated-category" already exists',
        ),
      );

      expect(service.isSlugAvailable).toHaveBeenCalledWith(
        'updated-category',
        1,
      );
      expect(service.isTitleAvailable).not.toHaveBeenCalled();
      expect(service.updateCategory).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when title already exists', async () => {
      mockCategoriesService.isSlugAvailable.mockResolvedValue(true);
      mockCategoriesService.isTitleAvailable.mockResolvedValue(false);

      await expect(controller.updateCategory(1, updateDto)).rejects.toThrow(
        new ConflictException(
          'Category with title "Updated Category" already exists',
        ),
      );

      expect(service.isSlugAvailable).toHaveBeenCalledWith(
        'updated-category',
        1,
      );
      expect(service.isTitleAvailable).toHaveBeenCalledWith(
        'Updated Category',
        1,
      );
      expect(service.updateCategory).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /categories/:id', () => {
    it('should delete a category', async () => {
      mockCategoriesService.deleteCategory.mockResolvedValue(undefined);

      await controller.deleteCategory(1);

      expect(service.deleteCategory).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /categories/:id/stats', () => {
    it('should return category statistics', async () => {
      const mockStats = {
        category: mockCategoryWithDetails,
        total_products: 10,
        active_products: 8,
        total_subcategories: 3,
      };
      mockCategoriesService.getCategoryWithStats.mockResolvedValue(mockStats);

      const result = await controller.getCategoryStats(1);

      expect(result).toEqual(mockStats);
      expect(service.getCategoryWithStats).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /categories/popular', () => {
    it('should return popular categories', async () => {
      const mockPopular = [mockCategoryWithDetails];
      mockCategoriesService.getPopularCategories.mockResolvedValue(mockPopular);

      const result = await controller.getPopularCategories();

      expect(result).toEqual(mockPopular);
      expect(service.getPopularCategories).toHaveBeenCalled();
    });
  });

  describe('GET /categories/:id/can-delete', () => {
    it('should check if category can be deleted', async () => {
      const mockCanDelete = {
        canDelete: true,
        category: mockCategoryWithDetails,
        dependencies: {
          totalProducts: 0,
          activeProducts: 0,
          totalSubCategories: 0,
        },
      };
      mockCategoriesService.checkCanDelete.mockResolvedValue(mockCanDelete);

      const result = await controller.checkCanDelete(1);

      expect(result).toEqual(mockCanDelete);
      expect(service.checkCanDelete).toHaveBeenCalledWith(1);
    });
  });
});

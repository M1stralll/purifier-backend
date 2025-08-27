import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { SubCategoriesController } from '../subCategories.controller';
import { SubCategoriesService } from '../subCategories.service';
import { SubCategoryDto } from '../subCategory.dto';
import { JwtAuthGuard } from '../../authentication/jwt-authentication.guard';

describe('SubCategoriesController', () => {
  let controller: SubCategoriesController;
  let service: SubCategoriesService;

  const mockSubCategory = {
    id: 1,
    title: 'Test SubCategory',
    description: 'Test Description',
    image: 'https://example.com/test.jpg',
    slug: 'test-subcategory',
    categoryId: 1,
    category: {
      id: 1,
      title: 'Test Category',
      slug: 'test-category',
    },
  };

  const mockSubCategoriesService = {
    getSubCategories: jest.fn(),
    getSubCategoryById: jest.fn(),
    getSubCategoryBySlug: jest.fn(),
    createSubCategory: jest.fn(),
    updateSubCategory: jest.fn(),
    deleteSubCategory: jest.fn(),
    getSubCategoriesByCategory: jest.fn(),
    searchSubCategories: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubCategoriesController],
      providers: [
        {
          provide: SubCategoriesService,
          useValue: mockSubCategoriesService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<SubCategoriesController>(SubCategoriesController);
    service = module.get<SubCategoriesService>(SubCategoriesService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /subcategories', () => {
    it('should return all subcategories', async () => {
      const mockSubCategories = [mockSubCategory];
      mockSubCategoriesService.getSubCategories.mockResolvedValue(mockSubCategories);

      const result = await controller.getSubCategories();

      expect(result).toEqual(mockSubCategories);
      expect(service.getSubCategories).toHaveBeenCalled();
    });
  });

  describe('GET /subcategories/id/:id', () => {
    it('should return a subcategory by id', async () => {
      mockSubCategoriesService.getSubCategoryById.mockResolvedValue(mockSubCategory);

      const result = await controller.getSubCategoryById(1);

      expect(result).toEqual(mockSubCategory);
      expect(service.getSubCategoryById).toHaveBeenCalledWith(1);
    });
  });

  describe('GET /subcategories/slug/:slug', () => {
    it('should return a subcategory by slug', async () => {
      mockSubCategoriesService.getSubCategoryBySlug.mockResolvedValue(mockSubCategory);

      const result = await controller.getSubCategoryBySlug('test-subcategory');

      expect(result).toEqual(mockSubCategory);
      expect(service.getSubCategoryBySlug).toHaveBeenCalledWith('test-subcategory');
    });
  });

  describe('POST /subcategories', () => {
    const createDto: SubCategoryDto = {
      title: 'New SubCategory',
      description: 'New Description',
      image: 'new.jpg',
      slug: 'new-subcategory',
      categoryId: 1,
    };

    it('should create a new subcategory', async () => {
      mockSubCategoriesService.createSubCategory.mockResolvedValue(mockSubCategory);

      const result = await controller.createSubCategory(createDto);

      expect(result).toEqual(mockSubCategory);
      expect(service.createSubCategory).toHaveBeenCalledWith(createDto);
    });
  });

  describe('PUT /subcategories/:id', () => {
    const updateDto: SubCategoryDto = {
      title: 'Updated SubCategory',
      description: 'Updated Description',
      image: 'updated.jpg',
      slug: 'updated-subcategory',
      categoryId: 1,
    };

    it('should update a subcategory', async () => {
      mockSubCategoriesService.updateSubCategory.mockResolvedValue(mockSubCategory);

      const result = await controller.updateSubCategory(1, updateDto);

      expect(result).toEqual(mockSubCategory);
      expect(service.updateSubCategory).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('DELETE /subcategories/:id', () => {
    it('should delete a subcategory', async () => {
      mockSubCategoriesService.deleteSubCategory.mockResolvedValue(undefined);

      await controller.deleteSubCategory(1);

      expect(service.deleteSubCategory).toHaveBeenCalledWith(1);
    });
  });
});
import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ConflictException } from '@nestjs/common';
import { SubCategoriesService } from '../subCategories.service';
import { SubCategoryRepository } from '../subcategory.repository';
import { SubCategoryQueryRepository } from '../subcategory-query.repository';
import { SubCategoryDto } from '../subCategory.dto';
import { SubCategory } from '../entities/subcategory.entity';

describe('SubCategoriesService', () => {
  let service: SubCategoriesService;
  let subCategoryRepository: SubCategoryRepository;
  let subCategoryQueryRepository: SubCategoryQueryRepository;

  const mockSubCategory: SubCategory = {
    id: 1,
    title: 'Test SubCategory',
    description: 'Test Description',
    image: 'test.jpg',
    slug: 'test-subcategory',
    categoryId: 1,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: {
      id: 1,
      title: 'Test Category',
      image: 'category.jpg',
      slug: 'test-category',
      createdAt: new Date(),
      updatedAt: new Date(),
      subCategories: [],
      products: [],
    },
    products: [],
  };

  const mockSubCategoryRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
  };

  const mockSubCategoryQueryRepository = {
    findAllWithDetails: jest.fn(),
    findByIdWithDetails: jest.fn(),
    findBySlugWithDetails: jest.fn(),
    findByCategoryId: jest.fn(),
    checkSlugExists: jest.fn(),
    search: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubCategoriesService,
        {
          provide: SubCategoryRepository,
          useValue: mockSubCategoryRepository,
        },
        {
          provide: SubCategoryQueryRepository,
          useValue: mockSubCategoryQueryRepository,
        },
      ],
    }).compile();

    service = module.get<SubCategoriesService>(SubCategoriesService);
    subCategoryRepository = module.get<SubCategoryRepository>(SubCategoryRepository);
    subCategoryQueryRepository = module.get<SubCategoryQueryRepository>(SubCategoryQueryRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSubCategories', () => {
    it('should return all subcategories', async () => {
      const mockSubCategories = [mockSubCategory];
      mockSubCategoryQueryRepository.findAllWithDetails.mockResolvedValue(mockSubCategories);

      const result = await service.getSubCategories();

      expect(result).toEqual(mockSubCategories);
      expect(subCategoryQueryRepository.findAllWithDetails).toHaveBeenCalled();
    });
  });

  describe('getSubCategoryById', () => {
    it('should return a subcategory by id', async () => {
      mockSubCategoryQueryRepository.findByIdWithDetails.mockResolvedValue(mockSubCategory);

      const result = await service.getSubCategoryById(1);

      expect(result).toEqual(mockSubCategory);
      expect(subCategoryQueryRepository.findByIdWithDetails).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when subcategory not found', async () => {
      mockSubCategoryQueryRepository.findByIdWithDetails.mockResolvedValue(null);

      await expect(service.getSubCategoryById(999)).rejects.toThrow(
        new NotFoundException('SubCategory with ID 999 not found'),
      );
    });
  });

  describe('getSubCategoryBySlug', () => {
    it('should return a subcategory by slug', async () => {
      mockSubCategoryQueryRepository.findBySlugWithDetails.mockResolvedValue(mockSubCategory);

      const result = await service.getSubCategoryBySlug('test-subcategory');

      expect(result).toEqual(mockSubCategory);
      expect(subCategoryQueryRepository.findBySlugWithDetails).toHaveBeenCalledWith('test-subcategory');
    });

    it('should throw NotFoundException when subcategory not found', async () => {
      mockSubCategoryQueryRepository.findBySlugWithDetails.mockResolvedValue(null);

      await expect(service.getSubCategoryBySlug('non-existent')).rejects.toThrow(
        new NotFoundException('SubCategory with slug "non-existent" not found'),
      );
    });
  });

  describe('createSubCategory', () => {
    const createDto: SubCategoryDto = {
      title: 'New SubCategory',
      description: 'New Description',
      image: 'new.jpg',
      slug: 'new-subcategory',
      categoryId: 1,
    };

    it('should create a subcategory when slug is available', async () => {
      mockSubCategoryQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockSubCategoryRepository.create.mockResolvedValue(mockSubCategory);

      const result = await service.createSubCategory(createDto);

      expect(result).toEqual(mockSubCategory);
      expect(subCategoryQueryRepository.checkSlugExists).toHaveBeenCalledWith('new-subcategory');
      expect(subCategoryRepository.create).toHaveBeenCalledWith(createDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockSubCategoryQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.createSubCategory(createDto)).rejects.toThrow(
        new ConflictException('SubCategory with slug "new-subcategory" already exists'),
      );

      expect(subCategoryRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('updateSubCategory', () => {
    const updateDto: SubCategoryDto = {
      title: 'Updated SubCategory',
      description: 'Updated Description',
      image: 'updated.jpg',
      slug: 'updated-subcategory',
      categoryId: 1,
    };

    it('should update a subcategory when slug is available', async () => {
      mockSubCategoryQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockSubCategoryRepository.update.mockResolvedValue(mockSubCategory);

      const result = await service.updateSubCategory(1, updateDto);

      expect(result).toEqual(mockSubCategory);
      expect(subCategoryQueryRepository.checkSlugExists).toHaveBeenCalledWith('updated-subcategory', 1);
      expect(subCategoryRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw ConflictException when slug already exists', async () => {
      mockSubCategoryQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.updateSubCategory(1, updateDto)).rejects.toThrow(
        new ConflictException('SubCategory with slug "updated-subcategory" already exists'),
      );

      expect(subCategoryRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when subcategory not found', async () => {
      mockSubCategoryQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockSubCategoryRepository.update.mockResolvedValue(null);

      await expect(service.updateSubCategory(999, updateDto)).rejects.toThrow(
        new NotFoundException('SubCategory with ID 999 not found'),
      );
    });
  });

  describe('deleteSubCategory', () => {
    it('should delete a subcategory', async () => {
      mockSubCategoryRepository.delete.mockResolvedValue(true);

      await service.deleteSubCategory(1);

      expect(subCategoryRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when subcategory not found', async () => {
      mockSubCategoryRepository.delete.mockResolvedValue(false);

      await expect(service.deleteSubCategory(999)).rejects.toThrow(
        new NotFoundException('SubCategory with ID 999 not found'),
      );
    });
  });

  describe('getSubCategoriesByCategory', () => {
    it('should return subcategories by category id', async () => {
      const mockSubCategories = [mockSubCategory];
      mockSubCategoryQueryRepository.findByCategoryId.mockResolvedValue(mockSubCategories);

      const result = await service.getSubCategoriesByCategory(1);

      expect(result).toEqual(mockSubCategories);
      expect(subCategoryQueryRepository.findByCategoryId).toHaveBeenCalledWith(1);
    });
  });

  describe('searchSubCategories', () => {
    it('should search subcategories', async () => {
      const mockSubCategories = [mockSubCategory];
      mockSubCategoryQueryRepository.search.mockResolvedValue(mockSubCategories);

      const result = await service.searchSubCategories('test');

      expect(result).toEqual(mockSubCategories);
      expect(subCategoryQueryRepository.search).toHaveBeenCalledWith('test');
    });
  });
});
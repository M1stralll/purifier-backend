import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { PromoService } from '../promo.service';
import { PromotionRepository } from '../promotion.repository';
import { PromotionQueryRepository } from '../promotion-query.repository';
import { PromoDto } from '../dto/promo.dto';
import { Promotion } from '../entities/promotion.entity';
import { ORDER } from '../../../utils/orderParams';

describe('PromoService', () => {
  let service: PromoService;
  let promotionRepository: PromotionRepository;
  let promotionQueryRepository: PromotionQueryRepository;

  const mockPromotion: Promotion = {
    id: 1,
    title: 'Test Promotion',
    slug: 'test-promotion',
    description: 'Test Description',
    shortDescription: 'Short Description',
    additionalInfo: 'Additional Info',
    banner: 'banner.jpg',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    createdAt: new Date(),
    updatedAt: new Date(),
    images: [],
  };

  const mockPromotionRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    findBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
  };

  const mockPromotionQueryRepository = {
    findWithPagination: jest.fn(),
    findBySlugWithDetails: jest.fn(),
    findPromosEndingSoon: jest.fn(),
    checkSlugExists: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PromoService,
        {
          provide: PromotionRepository,
          useValue: mockPromotionRepository,
        },
        {
          provide: PromotionQueryRepository,
          useValue: mockPromotionQueryRepository,
        },
      ],
    }).compile();

    service = module.get<PromoService>(PromoService);
    promotionRepository = module.get<PromotionRepository>(PromotionRepository);
    promotionQueryRepository = module.get<PromotionQueryRepository>(
      PromotionQueryRepository,
    );

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAll', () => {
    it('should return promotions with pagination', async () => {
      const mockResult = {
        items: [mockPromotion],
        totalCount: 1,
        hasNext: false,
      };
      mockPromotionQueryRepository.findWithPagination.mockResolvedValue(
        mockResult,
      );

      const filters = {
        orderBy: 'createdAt',
        sort: ORDER.DESC,
        page: 1,
        limit: 12,
      };

      const result = await service.getAll(filters);

      expect(result).toEqual({
        items: [mockPromotion],
        totalCount: 1,
        next: null,
      });
      expect(promotionQueryRepository.findWithPagination).toHaveBeenCalledWith(
        filters,
      );
    });

    it('should return next page when hasNext is true', async () => {
      const mockResult = {
        items: [mockPromotion],
        totalCount: 25,
        hasNext: true,
      };
      mockPromotionQueryRepository.findWithPagination.mockResolvedValue(
        mockResult,
      );

      const filters = {
        orderBy: 'createdAt',
        sort: ORDER.DESC,
        page: 1,
        limit: 12,
      };

      const result = await service.getAll(filters);

      expect(result.next).toBe(2);
    });
  });

  describe('getBySlug', () => {
    it('should return promotion by slug', async () => {
      mockPromotionQueryRepository.findBySlugWithDetails.mockResolvedValue(
        mockPromotion,
      );

      const result = await service.getBySlug('test-promotion');

      expect(result).toEqual(mockPromotion);
      expect(
        promotionQueryRepository.findBySlugWithDetails,
      ).toHaveBeenCalledWith('test-promotion');
    });

    it('should throw NotFoundException when promotion not found', async () => {
      mockPromotionQueryRepository.findBySlugWithDetails.mockResolvedValue(
        null,
      );

      await expect(service.getBySlug('non-existent')).rejects.toThrow(
        new NotFoundException('Promotion with slug "non-existent" not found'),
      );
    });
  });

  describe('create', () => {
    const createDto: PromoDto = {
      title: 'New Promotion',
      slug: 'new-promotion',
      description: 'New Description',
      shortDescription: 'New Short',
      additionalInfo: 'New Info',
      images: ['image1.jpg'],
      banner: 'banner.jpg',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
    };

    it('should create a promotion when slug is available', async () => {
      mockPromotionQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockPromotionRepository.create.mockResolvedValue(mockPromotion);

      const result = await service.create(createDto);

      expect(result).toEqual(mockPromotion);
      expect(promotionQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'new-promotion',
      );
      expect(promotionRepository.create).toHaveBeenCalledWith(createDto);
    });

    it('should throw NotFoundException when slug already exists', async () => {
      mockPromotionQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.create(createDto)).rejects.toThrow(
        new NotFoundException(
          'Promotion with slug "new-promotion" already exists',
        ),
      );

      expect(promotionRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    const updateDto: PromoDto = {
      title: 'Updated Promotion',
      slug: 'updated-promotion',
      description: 'Updated Description',
    };

    it('should update a promotion when slug is available', async () => {
      mockPromotionQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockPromotionRepository.update.mockResolvedValue(mockPromotion);

      const result = await service.update(1, updateDto);

      expect(result).toEqual(mockPromotion);
      expect(promotionQueryRepository.checkSlugExists).toHaveBeenCalledWith(
        'updated-promotion',
        1,
      );
      expect(promotionRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when slug already exists', async () => {
      mockPromotionQueryRepository.checkSlugExists.mockResolvedValue(true);

      await expect(service.update(1, updateDto)).rejects.toThrow(
        new NotFoundException(
          'Promotion with slug "updated-promotion" already exists',
        ),
      );

      expect(promotionRepository.update).not.toHaveBeenCalled();
    });

    it('should throw NotFoundException when promotion not found', async () => {
      mockPromotionQueryRepository.checkSlugExists.mockResolvedValue(false);
      mockPromotionRepository.update.mockResolvedValue(null);

      await expect(service.update(999, updateDto)).rejects.toThrow(
        new NotFoundException('Promotion with ID 999 not found'),
      );
    });
  });

  describe('delete', () => {
    it('should delete a promotion', async () => {
      mockPromotionRepository.delete.mockResolvedValue(true);

      await service.delete(1);

      expect(promotionRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when promotion not found', async () => {
      mockPromotionRepository.delete.mockResolvedValue(false);

      await expect(service.delete(999)).rejects.toThrow(
        new NotFoundException('Promotion with ID 999 not found'),
      );
    });
  });

  describe('getPromosEndingSoon', () => {
    it('should return promotions ending soon', async () => {
      const mockPromotions = [mockPromotion];
      mockPromotionQueryRepository.findPromosEndingSoon.mockResolvedValue(
        mockPromotions,
      );

      const result = await service.getPromosEndingSoon();

      expect(result).toEqual(mockPromotions);
      expect(promotionQueryRepository.findPromosEndingSoon).toHaveBeenCalled();
    });
  });
});

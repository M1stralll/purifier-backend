import { Test, TestingModule } from '@nestjs/testing';
import { PromoController } from '../promo.controller';
import { PromoService } from '../promo.service';
import { PromoDto, GetPromotionsQuery } from '../dto/promo.dto';
import { JwtAuthGuard } from '../../authentication/jwt-authentication.guard';
import { ORDER } from '../../../utils/orderParams';

describe('PromoController', () => {
  let controller: PromoController;
  let service: PromoService;

  const mockPromotion = {
    id: 1,
    title: 'Test Promotion',
    slug: 'test-promotion',
    description: 'Test Description',
    shortDescription: 'Short Description',
    additionalInfo: 'Additional Info',
    banner: 'banner.jpg',
    startDate: new Date('2024-01-01'),
    endDate: new Date('2024-12-31'),
    images: ['image1.jpg', 'image2.jpg'],
  };

  const mockPromoService = {
    getAll: jest.fn(),
    getBySlug: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getPromosEndingSoon: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PromoController],
      providers: [
        {
          provide: PromoService,
          useValue: mockPromoService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<PromoController>(PromoController);
    service = module.get<PromoService>(PromoService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /promotions', () => {
    it('should return all promotions with pagination', async () => {
      const mockResult = {
        items: [mockPromotion],
        totalCount: 1,
        next: null as number | null,
      };
      mockPromoService.getAll.mockResolvedValue(mockResult);

      const query: GetPromotionsQuery = {
        orderBy: 'createdAt',
        sort: ORDER.DESC,
        page: 1,
        limit: 12,
      };

      const result = await controller.getAll(query);

      expect(result).toEqual(mockResult);
      expect(service.getAll).toHaveBeenCalledWith(query);
    });

    it('should handle empty query parameters', async () => {
      const mockResult = {
        items: [] as any[],
        totalCount: 0,
        next: null as number | null,
      };
      mockPromoService.getAll.mockResolvedValue(mockResult);

      const result = await controller.getAll({});

      expect(result).toEqual(mockResult);
      expect(service.getAll).toHaveBeenCalledWith({});
    });
  });

  describe('GET /promotion/:slug', () => {
    it('should return a promotion by slug', async () => {
      mockPromoService.getBySlug.mockResolvedValue(mockPromotion);

      const result = await controller.getBySlug('test-promotion');

      expect(result).toEqual(mockPromotion);
      expect(service.getBySlug).toHaveBeenCalledWith('test-promotion');
    });
  });

  describe('POST /promotion', () => {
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

    it('should create a new promotion', async () => {
      mockPromoService.create.mockResolvedValue(mockPromotion);

      const result = await controller.create(createDto);

      expect(result).toEqual(mockPromotion);
      expect(service.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('PATCH /promotion/:id', () => {
    const updateDto: PromoDto = {
      title: 'Updated Promotion',
      slug: 'updated-promotion',
      description: 'Updated Description',
    };

    it('should update a promotion', async () => {
      mockPromoService.update.mockResolvedValue(mockPromotion);

      const result = await controller.update(1, updateDto);

      expect(result).toEqual(mockPromotion);
      expect(service.update).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('DELETE /promotion/:id', () => {
    it('should delete a promotion', async () => {
      mockPromoService.delete.mockResolvedValue(undefined);

      await controller.delete(1);

      expect(service.delete).toHaveBeenCalledWith(1);
    });
  });
});

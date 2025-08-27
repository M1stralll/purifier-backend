import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import BrandsController from '../brands.controller';
import { BrandsService } from '../brands.service';
import BrandDto from '../brand.dto';
import { Brand } from '../entities/brand.entity';

describe('BrandsController', () => {
  let controller: BrandsController;
  let service: BrandsService;

  const mockBrand: Brand = {
    id: 1,
    title: 'Test Brand',
    createdAt: new Date(),
    updatedAt: new Date(),
    products: [],
  };

  const mockBrandsService = {
    getBrands: jest.fn(),
    getBrandById: jest.fn(),
    createBrand: jest.fn(),
    updateBrand: jest.fn(),
    deleteBrand: jest.fn(),
    isTitleAvailable: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrandsController],
      providers: [
        {
          provide: BrandsService,
          useValue: mockBrandsService,
        },
      ],
    }).compile();

    controller = module.get<BrandsController>(BrandsController);
    service = module.get<BrandsService>(BrandsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /brands', () => {
    it('should return all brands', async () => {
      const mockBrands = [mockBrand];
      mockBrandsService.getBrands.mockResolvedValue(mockBrands);

      const result = await controller.getBrands();

      expect(result).toEqual(mockBrands);
      expect(service.getBrands).toHaveBeenCalled();
    });
  });

  describe('GET /brands/:id', () => {
    it('should return a brand by id', async () => {
      mockBrandsService.getBrandById.mockResolvedValue(mockBrand);

      const result = await controller.getBrandById(1);

      expect(result).toEqual(mockBrand);
      expect(service.getBrandById).toHaveBeenCalledWith(1);
    });
  });

  describe('POST /brands', () => {
    const createDto: BrandDto = { title: 'New Brand' };

    it('should create a new brand when title is available', async () => {
      mockBrandsService.isTitleAvailable.mockResolvedValue(true);
      mockBrandsService.createBrand.mockResolvedValue(mockBrand);

      const result = await controller.createBrand(createDto);

      expect(result).toEqual(mockBrand);
      expect(service.isTitleAvailable).toHaveBeenCalledWith('New Brand');
      expect(service.createBrand).toHaveBeenCalledWith(createDto);
    });

    it('should throw ConflictException when title already exists', async () => {
      mockBrandsService.isTitleAvailable.mockResolvedValue(false);

      await expect(controller.createBrand(createDto)).rejects.toThrow(
        new ConflictException('Brand with title "New Brand" already exists'),
      );

      expect(service.isTitleAvailable).toHaveBeenCalledWith('New Brand');
      expect(service.createBrand).not.toHaveBeenCalled();
    });
  });

  describe('PUT /brands/:id', () => {
    const updateDto: BrandDto = { title: 'Updated Brand' };

    it('should update a brand when title is available', async () => {
      mockBrandsService.isTitleAvailable.mockResolvedValue(true);
      mockBrandsService.updateBrand.mockResolvedValue(mockBrand);

      const result = await controller.updateBrand(1, updateDto);

      expect(result).toEqual(mockBrand);
      expect(service.isTitleAvailable).toHaveBeenCalledWith('Updated Brand', 1);
      expect(service.updateBrand).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw ConflictException when title already exists', async () => {
      mockBrandsService.isTitleAvailable.mockResolvedValue(false);

      await expect(controller.updateBrand(1, updateDto)).rejects.toThrow(
        new ConflictException(
          'Brand with title "Updated Brand" already exists',
        ),
      );

      expect(service.isTitleAvailable).toHaveBeenCalledWith('Updated Brand', 1);
      expect(service.updateBrand).not.toHaveBeenCalled();
    });
  });

  describe('DELETE /brands/:id', () => {
    it('should delete a brand', async () => {
      mockBrandsService.deleteBrand.mockResolvedValue(undefined);

      await controller.deleteBrand(1);

      expect(service.deleteBrand).toHaveBeenCalledWith(1);
    });
  });
});

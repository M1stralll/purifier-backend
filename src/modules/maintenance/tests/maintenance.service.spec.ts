import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { MaintenanceService } from '../maintenance.service';
import { MaintenanceRepository } from '../maintenance.repository';
import { MaintenanceQueryRepository } from '../maintenance-query.repository';
import { MaintenanceDto } from '../maintenance.dto';
import { Maintenance } from '../entities/maintenance.entity';

describe('MaintenanceService', () => {
  let service: MaintenanceService;
  let maintenanceRepository: MaintenanceRepository;
  let maintenanceQueryRepository: MaintenanceQueryRepository;

  const mockMaintenance: Maintenance = {
    id: 1,
    title: 'Test Service',
    description: 'Test Description',
    price: '1000₽',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockMaintenanceRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    exists: jest.fn(),
  };

  const mockMaintenanceQueryRepository = {
    findAllWithDetails: jest.fn(),
    findByIdWithDetails: jest.fn(),
    search: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MaintenanceService,
        {
          provide: MaintenanceRepository,
          useValue: mockMaintenanceRepository,
        },
        {
          provide: MaintenanceQueryRepository,
          useValue: mockMaintenanceQueryRepository,
        },
      ],
    }).compile();

    service = module.get<MaintenanceService>(MaintenanceService);
    maintenanceRepository = module.get<MaintenanceRepository>(MaintenanceRepository);
    maintenanceQueryRepository = module.get<MaintenanceQueryRepository>(MaintenanceQueryRepository);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getMaintenanceServices', () => {
    it('should return all maintenance services', async () => {
      const mockMaintenanceServices = [mockMaintenance];
      mockMaintenanceQueryRepository.findAllWithDetails.mockResolvedValue(mockMaintenanceServices);

      const result = await service.getMaintenanceServices();

      expect(result).toEqual(mockMaintenanceServices);
      expect(maintenanceQueryRepository.findAllWithDetails).toHaveBeenCalled();
    });
  });

  describe('getMaintenanceById', () => {
    it('should return a maintenance by id', async () => {
      mockMaintenanceQueryRepository.findByIdWithDetails.mockResolvedValue(mockMaintenance);

      const result = await service.getMaintenanceById(1);

      expect(result).toEqual(mockMaintenance);
      expect(maintenanceQueryRepository.findByIdWithDetails).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when maintenance not found', async () => {
      mockMaintenanceQueryRepository.findByIdWithDetails.mockResolvedValue(null);

      await expect(service.getMaintenanceById(999)).rejects.toThrow(
        new NotFoundException('Maintenance with ID 999 not found'),
      );
    });
  });

  describe('createMaintenance', () => {
    const createDto: MaintenanceDto = {
      title: 'New Maintenance',
      description: 'New Description',
      price: '2000₽',
    };

    it('should create a maintenance', async () => {
      mockMaintenanceRepository.create.mockResolvedValue(mockMaintenance);

      const result = await service.createMaintenance(createDto);

      expect(result).toEqual(mockMaintenance);
      expect(maintenanceRepository.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('updateMaintenance', () => {
    const updateDto: MaintenanceDto = {
      title: 'Updated Maintenance',
      description: 'Updated Description',
      price: '1500₽',
    };

    it('should update a maintenance', async () => {
      mockMaintenanceRepository.update.mockResolvedValue(mockMaintenance);

      const result = await service.updateMaintenance(1, updateDto);

      expect(result).toEqual(mockMaintenance);
      expect(maintenanceRepository.update).toHaveBeenCalledWith(1, updateDto);
    });

    it('should throw NotFoundException when maintenance not found', async () => {
      mockMaintenanceRepository.update.mockResolvedValue(null);

      await expect(service.updateMaintenance(999, updateDto)).rejects.toThrow(
        new NotFoundException('Maintenance with ID 999 not found'),
      );
    });
  });

  describe('deleteMaintenance', () => {
    it('should delete a maintenance', async () => {
      mockMaintenanceRepository.delete.mockResolvedValue(true);

      await service.deleteMaintenance(1);

      expect(maintenanceRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should throw NotFoundException when maintenance not found', async () => {
      mockMaintenanceRepository.delete.mockResolvedValue(false);

      await expect(service.deleteMaintenance(999)).rejects.toThrow(
        new NotFoundException('Maintenance with ID 999 not found'),
      );
    });
  });

  describe('searchMaintenance', () => {
    it('should search maintenance', async () => {
      const mockMaintenanceServices = [mockMaintenance];
      mockMaintenanceQueryRepository.search.mockResolvedValue(mockMaintenanceServices);

      const result = await service.searchMaintenance('test');

      expect(result).toEqual(mockMaintenanceServices);
      expect(maintenanceQueryRepository.search).toHaveBeenCalledWith('test');
    });
  });
});
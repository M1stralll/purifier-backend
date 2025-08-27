import { Test, TestingModule } from '@nestjs/testing';
import MaintenanceController from '../maintenance.controller';
import { MaintenanceService } from '../maintenance.service';
import { MaintenanceDto } from '../maintenance.dto';
import { JwtAuthGuard } from '../../authentication/jwt-authentication.guard';

describe('MaintenanceController', () => {
  let controller: MaintenanceController;
  let service: MaintenanceService;

  const mockMaintenance = {
    id: 1,
    title: 'Test Maintenance',
    description: 'Test Description',
    price: '1000₽',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockMaintenanceService = {
    getMaintenanceServices: jest.fn(),
    getMaintenanceById: jest.fn(),
    createMaintenance: jest.fn(),
    updateMaintenance: jest.fn(),
    deleteMaintenance: jest.fn(),
    searchMaintenance: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MaintenanceController],
      providers: [
        {
          provide: MaintenanceService,
          useValue: mockMaintenanceService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<MaintenanceController>(MaintenanceController);
    service = module.get<MaintenanceService>(MaintenanceService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /maintenance', () => {
    it('should return all maintenance services', async () => {
      const mockMaintenanceServices = [mockMaintenance];
      mockMaintenanceService.getMaintenanceServices.mockResolvedValue(mockMaintenanceServices);

      const result = await controller.getMaintenanceServices();

      expect(result).toEqual(mockMaintenanceServices);
      expect(service.getMaintenanceServices).toHaveBeenCalled();
    });
  });

  describe('GET /maintenance/:id', () => {
    it('should return a maintenance by id', async () => {
      mockMaintenanceService.getMaintenanceById.mockResolvedValue(mockMaintenance);

      const result = await controller.getMaintenanceById(1);

      expect(result).toEqual(mockMaintenance);
      expect(service.getMaintenanceById).toHaveBeenCalledWith(1);
    });
  });

  describe('POST /maintenance', () => {
    const createDto: MaintenanceDto = {
      title: 'New Maintenance',
      description: 'New Description',
      price: '2000₽',
    };

    it('should create a new maintenance', async () => {
      mockMaintenanceService.createMaintenance.mockResolvedValue(mockMaintenance);

      const result = await controller.createMaintenance(createDto);

      expect(result).toEqual(mockMaintenance);
      expect(service.createMaintenance).toHaveBeenCalledWith(createDto);
    });
  });

  describe('PUT /maintenance/:id', () => {
    const updateDto: MaintenanceDto = {
      title: 'Updated Maintenance',
      description: 'Updated Description',
      price: '1500₽',
    };

    it('should update a maintenance', async () => {
      mockMaintenanceService.updateMaintenance.mockResolvedValue(mockMaintenance);

      const result = await controller.updateMaintenance(1, updateDto);

      expect(result).toEqual(mockMaintenance);
      expect(service.updateMaintenance).toHaveBeenCalledWith(1, updateDto);
    });
  });

  describe('DELETE /maintenance/:id', () => {
    it('should delete a maintenance', async () => {
      mockMaintenanceService.deleteMaintenance.mockResolvedValue(undefined);

      await controller.deleteMaintenance(1);

      expect(service.deleteMaintenance).toHaveBeenCalledWith(1);
    });
  });
});
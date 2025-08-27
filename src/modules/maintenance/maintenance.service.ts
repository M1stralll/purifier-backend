import { Injectable, NotFoundException } from '@nestjs/common';
import { MaintenanceRepository } from './maintenance.repository';
import { MaintenanceQueryRepository } from './maintenance-query.repository';
import { MaintenanceDto } from './maintenance.dto';

@Injectable()
export class MaintenanceService {
  constructor(
    private readonly maintenanceRepository: MaintenanceRepository,
    private readonly maintenanceQueryRepository: MaintenanceQueryRepository,
  ) {}

  async getMaintenanceServices() {
    return this.maintenanceQueryRepository.findAllWithDetails();
  }

  async getMaintenanceById(id: number) {
    const maintenance = await this.maintenanceQueryRepository.findByIdWithDetails(id);
    if (!maintenance) {
      throw new NotFoundException(`Maintenance with ID ${id} not found`);
    }
    return maintenance;
  }

  async createMaintenance(maintenanceData: MaintenanceDto) {
    return this.maintenanceRepository.create(maintenanceData);
  }

  async updateMaintenance(id: number, maintenanceData: MaintenanceDto) {
    const maintenance = await this.maintenanceRepository.update(id, maintenanceData);
    if (!maintenance) {
      throw new NotFoundException(`Maintenance with ID ${id} not found`);
    }
    return maintenance;
  }

  async deleteMaintenance(id: number) {
    const deleted = await this.maintenanceRepository.delete(id);
    if (!deleted) {
      throw new NotFoundException(`Maintenance with ID ${id} not found`);
    }
  }

  async searchMaintenance(searchTerm: string) {
    return this.maintenanceQueryRepository.search(searchTerm);
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Maintenance } from './entities/maintenance.entity';
import { MaintenanceDto } from './maintenance.dto';

@Injectable()
export class MaintenanceRepository {
  constructor(
    @InjectRepository(Maintenance)
    private readonly maintenanceRepository: Repository<Maintenance>,
  ) {}

  async findAll(): Promise<Maintenance[]> {
    return this.maintenanceRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: number): Promise<Maintenance | null> {
    return this.maintenanceRepository.findOne({ where: { id } });
  }

  async create(maintenanceData: MaintenanceDto): Promise<Maintenance> {
    const maintenance = this.maintenanceRepository.create({
      title: maintenanceData.title,
      description: maintenanceData.description,
      price: maintenanceData.price,
    });

    return this.maintenanceRepository.save(maintenance);
  }

  async update(id: number, maintenanceData: MaintenanceDto): Promise<Maintenance | null> {
    await this.maintenanceRepository.update(id, {
      title: maintenanceData.title,
      description: maintenanceData.description,
      price: maintenanceData.price,
    });

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.maintenanceRepository.delete(id);
    return result.affected > 0;
  }

  async exists(id: number): Promise<boolean> {
    const count = await this.maintenanceRepository.count({ where: { id } });
    return count > 0;
  }
}
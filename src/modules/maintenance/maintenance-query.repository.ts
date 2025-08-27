import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Maintenance } from './entities/maintenance.entity';

@Injectable()
export class MaintenanceQueryRepository {
  constructor(
    @InjectRepository(Maintenance)
    private readonly maintenanceRepository: Repository<Maintenance>,
  ) {}

  async findAllWithDetails(): Promise<Maintenance[]> {
    return this.maintenanceRepository.find({
      order: { title: 'ASC' },
    });
  }

  async findByIdWithDetails(id: number): Promise<Maintenance | null> {
    return this.maintenanceRepository.findOne({ where: { id } });
  }

  async search(searchTerm: string): Promise<Maintenance[]> {
    return this.maintenanceRepository
      .createQueryBuilder('maintenance')
      .where('maintenance.title ILIKE :search', { search: `%${searchTerm}%` })
      .orWhere('maintenance.description ILIKE :search', { search: `%${searchTerm}%` })
      .orderBy('maintenance.title', 'ASC')
      .getMany();
  }
}
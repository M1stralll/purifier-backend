import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { MaintenanceService } from './maintenance.service';
import { MaintenanceRepository } from './maintenance.repository';
import { MaintenanceQueryRepository } from './maintenance-query.repository';
import { Maintenance } from './entities/maintenance.entity';
import MaintenanceController from './maintenance.controller';
import { AuthenticationModule } from '../authentication/authentication.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Maintenance]),
    ConfigModule,
    AuthenticationModule,
  ],
  controllers: [MaintenanceController],
  providers: [MaintenanceService, MaintenanceRepository, MaintenanceQueryRepository],
  exports: [MaintenanceService],
})
export class MaintenanceModule {}

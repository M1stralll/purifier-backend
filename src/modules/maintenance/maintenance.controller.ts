import {
  Body,
  ClassSerializerInterceptor,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../authentication/jwt-authentication.guard';
import { MaintenanceDto } from './maintenance.dto';
import { MaintenanceService } from './maintenance.service';

@ApiTags('Maintenance')
@Controller('maintenance')
@UseInterceptors(ClassSerializerInterceptor)
export default class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Get()
  getMaintenanceServices() {
    return this.maintenanceService.getMaintenanceServices();
  }

  @Get(':id')
  getMaintenanceById(@Param('id') id: number) {
    return this.maintenanceService.getMaintenanceById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  updateMaintenance(@Param('id') id: number, @Body() maintenanceData: MaintenanceDto) {
    return this.maintenanceService.updateMaintenance(id, maintenanceData);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  createMaintenance(@Body() maintenanceData: MaintenanceDto) {
    return this.maintenanceService.createMaintenance(maintenanceData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  deleteMaintenance(@Param('id') id: number) {
    return this.maintenanceService.deleteMaintenance(id);
  }
}

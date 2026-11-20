import { Module } from '@nestjs/common';
import { NearbyServicesController } from './nearby-services.controller.js';
import { NearbyServicesService } from './nearby-services.service.js';

@Module({
  controllers: [NearbyServicesController],
  providers: [NearbyServicesService],
})
export class NearbyServicesModule {}

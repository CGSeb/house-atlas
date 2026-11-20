import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type DwellingParams,
  DwellingParamsSchema,
  type NearbyServices,
} from '@house-atlas/shared';
import { NearbyServicesService } from './nearby-services.service.js';

@Controller('dwellings')
export class NearbyServicesController {
  constructor(private readonly nearbyServicesService: NearbyServicesService) {}

  @Get(':addressId/services')
  findOne(
    @Param({
      schema: DwellingParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { addressId }: DwellingParams,
  ): Promise<NearbyServices> {
    return this.nearbyServicesService.findOne(addressId);
  }
}

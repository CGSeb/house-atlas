import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type Building,
  type BuildingParams,
  BuildingParamsSchema,
} from '@house-atlas/shared';
import { BuildingsService } from './buildings.service.js';

@Controller('buildings')
export class BuildingsController {
  constructor(private readonly buildingsService: BuildingsService) {}

  @Get(':rnbId')
  findOne(
    @Param({
      schema: BuildingParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { rnbId }: BuildingParams,
  ): Promise<Building> {
    return this.buildingsService.findOne(rnbId);
  }
}

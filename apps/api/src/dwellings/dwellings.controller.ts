import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type Dwelling,
  type DwellingParams,
  DwellingParamsSchema,
} from '@house-atlas/shared';
import { DwellingsService } from './dwellings.service.js';

@Controller('dwellings')
export class DwellingsController {
  constructor(private readonly dwellingsService: DwellingsService) {}

  @Get(':addressId')
  findOne(
    @Param({
      schema: DwellingParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { addressId }: DwellingParams,
  ): Promise<Dwelling> {
    return this.dwellingsService.findOne(addressId);
  }
}

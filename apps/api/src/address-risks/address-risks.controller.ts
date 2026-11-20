import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type AddressRisks,
  type DwellingParams,
  DwellingParamsSchema,
} from '@house-atlas/shared';
import { AddressRisksService } from './address-risks.service.js';

@Controller('dwellings')
export class AddressRisksController {
  constructor(private readonly addressRisksService: AddressRisksService) {}

  @Get(':addressId/risks')
  findOne(
    @Param({
      schema: DwellingParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { addressId }: DwellingParams,
  ): Promise<AddressRisks> {
    return this.addressRisksService.findOne(addressId);
  }
}

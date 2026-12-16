import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type CommuneParams,
  CommuneParamsSchema,
  type CommunePrices,
} from '@house-atlas/shared';
import { CommunePricesService } from './commune-prices.service.js';

@Controller('communes')
export class CommunePricesController {
  constructor(private readonly communePricesService: CommunePricesService) {}

  @Get(':code/prices')
  findOne(
    @Param({
      schema: CommuneParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: CommuneParams,
  ): Promise<CommunePrices> {
    return this.communePricesService.findOne(code);
  }
}

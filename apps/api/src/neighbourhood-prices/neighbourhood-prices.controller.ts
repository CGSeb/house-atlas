import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type NeighbourhoodParams,
  NeighbourhoodParamsSchema,
  type NeighbourhoodPrices,
} from '@house-atlas/shared';
import { NeighbourhoodPricesService } from './neighbourhood-prices.service.js';

@Controller('neighbourhoods')
export class NeighbourhoodPricesController {
  constructor(
    private readonly neighbourhoodPricesService: NeighbourhoodPricesService,
  ) {}

  @Get(':code/prices')
  findOne(
    @Param({
      schema: NeighbourhoodParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: NeighbourhoodParams,
  ): Promise<NeighbourhoodPrices> {
    return this.neighbourhoodPricesService.findOne(code);
  }
}

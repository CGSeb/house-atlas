import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type Neighbourhood,
  type NeighbourhoodParams,
  NeighbourhoodParamsSchema,
} from '@house-atlas/shared';
import { NeighbourhoodsService } from './neighbourhoods.service.js';

@Controller('neighbourhoods')
export class NeighbourhoodsController {
  constructor(private readonly neighbourhoodsService: NeighbourhoodsService) {}

  @Get(':code')
  findOne(
    @Param({
      schema: NeighbourhoodParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: NeighbourhoodParams,
  ): Promise<Neighbourhood> {
    return this.neighbourhoodsService.findOne(code);
  }
}

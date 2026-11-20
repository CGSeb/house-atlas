import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type NeighbourhoodParams,
  NeighbourhoodParamsSchema,
  type NeighbourhoodRents,
} from '@house-atlas/shared';
import { NeighbourhoodRentsService } from './neighbourhood-rents.service.js';

@Controller('neighbourhoods')
export class NeighbourhoodRentsController {
  constructor(
    private readonly neighbourhoodRentsService: NeighbourhoodRentsService,
  ) {}

  @Get(':code/rents')
  findOne(
    @Param({
      schema: NeighbourhoodParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: NeighbourhoodParams,
  ): Promise<NeighbourhoodRents> {
    return this.neighbourhoodRentsService.findOne(code);
  }
}

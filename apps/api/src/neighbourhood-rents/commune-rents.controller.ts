import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type CommuneParams,
  CommuneParamsSchema,
  type CommuneRents,
} from '@house-atlas/shared';
import { NeighbourhoodRentsService } from './neighbourhood-rents.service.js';

@Controller('communes')
export class CommuneRentsController {
  constructor(
    private readonly neighbourhoodRentsService: NeighbourhoodRentsService,
  ) {}

  @Get(':code/rents')
  findOne(
    @Param({
      schema: CommuneParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: CommuneParams,
  ): Promise<CommuneRents> {
    return this.neighbourhoodRentsService.findCommune(code);
  }
}

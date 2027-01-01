import {
  Controller,
  Get,
  Param,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type Commune,
  type CommuneParams,
  CommuneParamsSchema,
} from '@house-atlas/shared';
import { CommunesService } from './communes.service.js';

@Controller('communes')
export class CommunesController {
  constructor(private readonly communesService: CommunesService) {}

  @Get(':code')
  findOne(
    @Param({
      schema: CommuneParamsSchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { code }: CommuneParams,
  ): Promise<Commune> {
    return this.communesService.findOne(code);
  }
}

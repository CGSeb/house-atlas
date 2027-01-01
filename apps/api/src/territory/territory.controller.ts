import { Controller, Get } from '@nestjs/common';
import type { Territory } from '@house-atlas/shared';
import { TerritoryService } from './territory.service.js';

@Controller('territory')
export class TerritoryController {
  constructor(private readonly territoryService: TerritoryService) {}

  @Get()
  find(): Promise<Territory> {
    return this.territoryService.find();
  }
}

import { Module } from '@nestjs/common';
import { NeighbourhoodsController } from './neighbourhoods.controller.js';
import { NeighbourhoodsService } from './neighbourhoods.service.js';

@Module({
  controllers: [NeighbourhoodsController],
  providers: [NeighbourhoodsService],
})
export class NeighbourhoodsModule {}

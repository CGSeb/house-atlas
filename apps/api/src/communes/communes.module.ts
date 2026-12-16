import { Module } from '@nestjs/common';
import { NeighbourhoodsModule } from '../neighbourhoods/neighbourhoods.module.js';
import { CommunesController } from './communes.controller.js';
import { CommunesService } from './communes.service.js';

@Module({
  imports: [NeighbourhoodsModule],
  controllers: [CommunesController],
  providers: [CommunesService],
  exports: [CommunesService],
})
export class CommunesModule {}

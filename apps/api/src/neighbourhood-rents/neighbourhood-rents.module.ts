import { Module } from '@nestjs/common';
import { NeighbourhoodRentsController } from './neighbourhood-rents.controller.js';
import { NeighbourhoodRentsService } from './neighbourhood-rents.service.js';

@Module({
  controllers: [NeighbourhoodRentsController],
  providers: [NeighbourhoodRentsService],
})
export class NeighbourhoodRentsModule {}

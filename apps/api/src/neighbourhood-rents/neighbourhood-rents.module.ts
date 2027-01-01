import { Module } from '@nestjs/common';
import { CommuneRentsController } from './commune-rents.controller.js';
import { NeighbourhoodRentsController } from './neighbourhood-rents.controller.js';
import { NeighbourhoodRentsService } from './neighbourhood-rents.service.js';

@Module({
  controllers: [NeighbourhoodRentsController, CommuneRentsController],
  providers: [NeighbourhoodRentsService],
})
export class NeighbourhoodRentsModule {}

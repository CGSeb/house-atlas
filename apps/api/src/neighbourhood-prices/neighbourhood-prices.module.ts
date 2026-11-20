import { Module } from '@nestjs/common';
import { NeighbourhoodPricesController } from './neighbourhood-prices.controller.js';
import { NeighbourhoodPricesService } from './neighbourhood-prices.service.js';

@Module({
  controllers: [NeighbourhoodPricesController],
  providers: [NeighbourhoodPricesService],
})
export class NeighbourhoodPricesModule {}

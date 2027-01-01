import { Module } from '@nestjs/common';
import { CommunesModule } from '../communes/communes.module.js';
import { CommunePricesController } from './commune-prices.controller.js';
import { CommunePricesService } from './commune-prices.service.js';
import { NeighbourhoodPricesController } from './neighbourhood-prices.controller.js';
import { NeighbourhoodPricesService } from './neighbourhood-prices.service.js';

@Module({
  imports: [CommunesModule],
  controllers: [NeighbourhoodPricesController, CommunePricesController],
  providers: [NeighbourhoodPricesService, CommunePricesService],
})
export class NeighbourhoodPricesModule {}

import { Module } from '@nestjs/common';
import { AddressSearchModule } from '../address-search/address-search.module.js';
import { BuildingsController } from './buildings.controller.js';
import { BuildingsService } from './buildings.service.js';

@Module({
  imports: [AddressSearchModule],
  controllers: [BuildingsController],
  providers: [BuildingsService],
})
export class BuildingsModule {}

import { Module } from '@nestjs/common';
import { AddressSearchController } from './address-search.controller.js';
import { AddressSearchService } from './address-search.service.js';

@Module({
  controllers: [AddressSearchController],
  providers: [AddressSearchService],
  exports: [AddressSearchService],
})
export class AddressSearchModule {}

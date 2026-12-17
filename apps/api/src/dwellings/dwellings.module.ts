import { Module } from '@nestjs/common';
import { AddressSearchModule } from '../address-search/address-search.module.js';
import { CollectiveDiagnosesService } from './collective-diagnoses.service.js';
import { DwellingsController } from './dwellings.controller.js';
import { DwellingsService } from './dwellings.service.js';

@Module({
  imports: [AddressSearchModule],
  controllers: [DwellingsController],
  providers: [DwellingsService, CollectiveDiagnosesService],
})
export class DwellingsModule {}

import { Module } from '@nestjs/common';
import { AddressRisksController } from './address-risks.controller.js';
import { AddressRisksService } from './address-risks.service.js';

@Module({
  controllers: [AddressRisksController],
  providers: [AddressRisksService],
})
export class AddressRisksModule {}

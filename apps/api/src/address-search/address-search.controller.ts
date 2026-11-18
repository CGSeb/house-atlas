import {
  Controller,
  Get,
  Query,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import {
  type AddressSearchQuery,
  AddressSearchQuerySchema,
  type AddressSearchResponse,
} from '@house-atlas/shared';
import { AddressSearchService } from './address-search.service.js';

@Controller('addresses')
export class AddressSearchController {
  constructor(private readonly addressSearchService: AddressSearchService) {}

  @Get('search')
  search(
    @Query({
      schema: AddressSearchQuerySchema,
      pipes: [new StandardSchemaValidationPipe()],
    })
    { q }: AddressSearchQuery,
  ): Promise<AddressSearchResponse> {
    return this.addressSearchService.search(q);
  }
}

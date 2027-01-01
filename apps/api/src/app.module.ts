import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { AddressRisksModule } from './address-risks/address-risks.module.js';
import { AddressSearchModule } from './address-search/address-search.module.js';
import { BuildingsModule } from './buildings/buildings.module.js';
import { CommunesModule } from './communes/communes.module.js';
import { type Env, ROOT_ENV_FILE, validateEnv } from './config/env.js';
import { DwellingsModule } from './dwellings/dwellings.module.js';
import { HealthModule } from './health/health.module.js';
import { NearbyServicesModule } from './nearby-services/nearby-services.module.js';
import { NeighbourhoodPricesModule } from './neighbourhood-prices/neighbourhood-prices.module.js';
import { NeighbourhoodRentsModule } from './neighbourhood-rents/neighbourhood-rents.module.js';
import { NeighbourhoodsModule } from './neighbourhoods/neighbourhoods.module.js';
import { TerritoryModule } from './territory/territory.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ROOT_ENV_FILE,
      validate: validateEnv,
    }),
    DrizzleModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        drizzle,
        connection: config.get('DATABASE_URL', { infer: true }),
      }),
    }),
    AddressRisksModule,
    AddressSearchModule,
    BuildingsModule,
    CommunesModule,
    DwellingsModule,
    HealthModule,
    NearbyServicesModule,
    NeighbourhoodPricesModule,
    NeighbourhoodRentsModule,
    NeighbourhoodsModule,
    TerritoryModule,
  ],
})
export class AppModule {}

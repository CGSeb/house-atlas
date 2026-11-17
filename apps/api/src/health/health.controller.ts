import { Controller, Get } from '@nestjs/common';
import type { Health } from '@house-atlas/shared';
import { HealthService } from './health.service.js';

@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  check(): Promise<Health> {
    return this.healthService.check();
  }
}

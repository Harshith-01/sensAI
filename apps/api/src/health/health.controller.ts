import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { parseHealthResponse } from '@sensai/contracts';

// Nest emits this dependency as constructor metadata at runtime.
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
import { HealthService } from './health.service.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check API and MongoDB readiness' })
  @ApiOkResponse({ description: 'The API and its required database are ready.' })
  getHealth() {
    return parseHealthResponse(this.healthService.getHealth());
  }
}

import { Controller, Get } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Health check' })
  getHealth() {
    return this.appService.getHealth();
  }

  // Hidden helper route used only to verify Sentry error tracking is wired up correctly.
  // Visit GET /debug-sentry once after setting SENTRY_DSN, then check your Sentry dashboard.
  @Get('debug-sentry')
  @ApiExcludeEndpoint()
  triggerError() {
    throw new Error('Test error: Sentry integration is working correctly!');
  }
}

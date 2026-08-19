import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      service: 'nestjs-ai-chatbot',
      timestamp: new Date().toISOString(),
    };
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { EmailService } from '../email/email.service';
import { SendMessageDto } from './dto/send-message.dto';
import { ChatResponseDto } from './dto/chat-response.dto';

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Send a message to the AI chatbot',
    description:
      'Sends a user message to the configured OpenAI model and returns the reply. ' +
      'Pass a sessionId to continue a previous conversation, or omit it to start a new one. ' +
      'Optionally pass emailTranscriptTo to receive the exchange by email via Resend.',
  })
  @ApiResponse({
    status: 201,
    description: 'AI reply generated successfully',
    type: ChatResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({
    status: 500,
    description: 'AI provider or email provider error',
  })
  async sendMessage(@Body() dto: SendMessageDto): Promise<ChatResponseDto> {
    const result = await this.chatService.sendMessage(
      dto.message,
      dto.sessionId,
    );

    let emailSent = false;
    if (dto.emailTranscriptTo) {
      await this.emailService.sendChatTranscript(
        dto.emailTranscriptTo,
        result.sessionId,
        dto.message,
        result.reply,
      );
      emailSent = true;
    }

    return { ...result, emailSent };
  }

  @Get(':sessionId/history')
  @ApiOperation({ summary: 'Get the message history for a chat session' })
  @ApiParam({
    name: 'sessionId',
    description: 'The session id returned from POST /chat',
  })
  @ApiResponse({ status: 200, description: 'List of messages for the session' })
  getHistory(@Param('sessionId') sessionId: string) {
    return { sessionId, messages: this.chatService.getHistory(sessionId) };
  }

  @Delete(':sessionId')
  @HttpCode(200)
  @ApiOperation({ summary: 'Clear/delete a chat session' })
  @ApiParam({ name: 'sessionId', description: 'The session id to delete' })
  @ApiResponse({
    status: 200,
    description: 'Whether the session existed and was deleted',
  })
  clearSession(@Param('sessionId') sessionId: string) {
    const deleted = this.chatService.clearSession(sessionId);
    return { sessionId, deleted };
  }
}

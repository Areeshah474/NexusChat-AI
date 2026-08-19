import { ApiProperty } from '@nestjs/swagger';

export class ChatResponseDto {
  @ApiProperty({ description: 'The session id for this conversation' })
  sessionId: string;

  @ApiProperty({ description: "The AI model's reply" })
  reply: string;

  @ApiProperty({
    description: 'Total number of messages stored for this session',
  })
  messageCount: number;

  @ApiProperty({
    description: 'Whether a transcript email was sent',
    required: false,
  })
  emailSent?: boolean;
}

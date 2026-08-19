import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SendMessageDto {
  @ApiProperty({
    description: 'The message from the user to send to the AI chatbot',
    example: 'What is the capital of France?',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  message: string;

  @ApiPropertyOptional({
    description:
      'A session id used to keep conversation history in memory. If omitted, a new session is created and returned in the response.',
    example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiPropertyOptional({
    description:
      'If provided, a transcript/summary of the conversation will be emailed to this address via Resend after the reply is generated.',
    example: 'areeshah@example.com',
  })
  @IsOptional()
  @IsEmail()
  emailTranscriptTo?: string;
}

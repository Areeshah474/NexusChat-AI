import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { randomUUID } from 'crypto';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface Session {
  messages: ChatMessage[];
  createdAt: Date;
}

const SYSTEM_PROMPT =
  'You are a friendly, helpful AI assistant embedded in a NestJS demo application. Keep answers concise and clear.';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly openai: OpenAI;
  private readonly model: string;

  // Simple in-memory session store. Swap for Redis/DB for production use.
  private readonly sessions = new Map<string, Session>();

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'OPENAI_API_KEY is not set. Chat requests will fail until it is configured in .env',
      );
    }
    this.openai = new OpenAI({ apiKey, baseURL: 'https://api.groq.com/openai/v1' });
    this.model =
      this.configService.get<string>('OPENAI_MODEL') ?? 'llama-3.3-70b-versatile';
  }

  private getOrCreateSession(sessionId?: string): {
    id: string;
    session: Session;
  } {
    if (sessionId && this.sessions.has(sessionId)) {
      return { id: sessionId, session: this.sessions.get(sessionId)! };
    }
    const id = sessionId ?? randomUUID();
    const session: Session = {
      messages: [{ role: 'system', content: SYSTEM_PROMPT }],
      createdAt: new Date(),
    };
    this.sessions.set(id, session);
    return { id, session };
  }

  async sendMessage(userMessage: string, sessionId?: string) {
    const { id, session } = this.getOrCreateSession(sessionId);

    session.messages.push({ role: 'user', content: userMessage });

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: session.messages,
        temperature: 0.7,
        max_tokens: 500,
      });

      const reply =
        completion.choices[0]?.message?.content?.trim() ??
        "Sorry, I couldn't generate a response.";

      session.messages.push({ role: 'assistant', content: reply });

      return {
        sessionId: id,
        reply,
        messageCount: session.messages.length - 1, // exclude system prompt
      };
    } catch (error) {
      this.logger.error('OpenAI request failed', error as Error);
      // Re-thrown error is caught by the global Sentry exception filter (see main.ts)
      throw new InternalServerErrorException(
        'Failed to get a response from the AI model. Please try again later.',
      );
    }
  }

  getHistory(sessionId: string): ChatMessage[] {
    const session = this.sessions.get(sessionId);
    if (!session) return [];
    return session.messages.filter((m) => m.role !== 'system');
  }

  clearSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }
}

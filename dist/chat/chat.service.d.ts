import { ConfigService } from '@nestjs/config';
export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
export declare class ChatService {
    private readonly configService;
    private readonly logger;
    private readonly openai;
    private readonly model;
    private readonly sessions;
    constructor(configService: ConfigService);
    private getOrCreateSession;
    sendMessage(userMessage: string, sessionId?: string): Promise<{
        sessionId: string;
        reply: string;
        messageCount: number;
    }>;
    getHistory(sessionId: string): ChatMessage[];
    clearSession(sessionId: string): boolean;
}

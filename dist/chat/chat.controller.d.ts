import { ChatService } from './chat.service';
import { EmailService } from '../email/email.service';
import { SendMessageDto } from './dto/send-message.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
export declare class ChatController {
    private readonly chatService;
    private readonly emailService;
    constructor(chatService: ChatService, emailService: EmailService);
    sendMessage(dto: SendMessageDto): Promise<ChatResponseDto>;
    getHistory(sessionId: string): {
        sessionId: string;
        messages: import("./chat.service").ChatMessage[];
    };
    clearSession(sessionId: string): {
        sessionId: string;
        deleted: boolean;
    };
}

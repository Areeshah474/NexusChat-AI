import { ConfigService } from '@nestjs/config';
export declare class EmailService {
    private readonly configService;
    private readonly logger;
    private readonly resend;
    private readonly fromEmail;
    constructor(configService: ConfigService);
    sendEmail(to: string, subject: string, html: string): Promise<{
        success: boolean;
        id: string;
    }>;
    sendChatTranscript(to: string, sessionId: string, userMessage: string, aiReply: string): Promise<{
        success: boolean;
        id: string;
    }>;
    sendErrorAlert(to: string, errorMessage: string): Promise<{
        success: boolean;
        id: string;
    }>;
}

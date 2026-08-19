"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const resend_1 = require("resend");
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    resend;
    fromEmail;
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('RESEND_API_KEY');
        if (!apiKey) {
            this.logger.warn('RESEND_API_KEY is not set. Email sending will fail until it is configured in .env');
        }
        this.resend = new resend_1.Resend(apiKey);
        this.fromEmail =
            this.configService.get('RESEND_FROM_EMAIL') ??
                'onboarding@resend.dev';
    }
    async sendEmail(to, subject, html) {
        try {
            const { data, error } = await this.resend.emails.send({
                from: this.fromEmail,
                to,
                subject,
                html,
            });
            if (error) {
                this.logger.error(`Resend API returned an error: ${JSON.stringify(error)}`);
                throw new Error(error.message ?? 'Resend failed to send email');
            }
            this.logger.log(`Email sent to ${to} (id: ${data?.id})`);
            return { success: true, id: data?.id };
        }
        catch (error) {
            this.logger.error('Failed to send email', error);
            throw error;
        }
    }
    async sendChatTranscript(to, sessionId, userMessage, aiReply) {
        const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="color: #4f46e5;">Your AI Chatbot Conversation</h2>
        <p><strong>Session:</strong> ${sessionId}</p>
        <div style="background:#f3f4f6; padding:12px; border-radius:8px; margin:12px 0;">
          <p><strong>You:</strong> ${escapeHtml(userMessage)}</p>
        </div>
        <div style="background:#eef2ff; padding:12px; border-radius:8px;">
          <p><strong>AI:</strong> ${escapeHtml(aiReply)}</p>
        </div>
        <p style="color:#6b7280; font-size:12px; margin-top:24px;">Sent automatically by the NestJS AI Chatbot demo.</p>
      </div>
    `;
        return this.sendEmail(to, 'Your AI Chatbot Conversation Transcript', html);
    }
    async sendErrorAlert(to, errorMessage) {
        const html = `
      <div style="font-family: Arial, sans-serif;">
        <h2 style="color:#dc2626;">Application Error Alert</h2>
        <p>${escapeHtml(errorMessage)}</p>
      </div>
    `;
        return this.sendEmail(to, 'Application Error Alert', html);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
function escapeHtml(input) {
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
//# sourceMappingURL=email.service.js.map
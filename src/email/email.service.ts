import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;
  private readonly fromEmail: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY');
    if (!apiKey) {
      this.logger.warn(
        'RESEND_API_KEY is not set. Email sending will fail until it is configured in .env',
      );
    }
    this.resend = new Resend(apiKey);
    this.fromEmail =
      this.configService.get<string>('RESEND_FROM_EMAIL') ??
      'onboarding@resend.dev';
  }

  /**
   * Sends a plain transactional email via Resend.
   */
  async sendEmail(to: string, subject: string, html: string) {
    try {
      const { data, error } = await this.resend.emails.send({
        from: this.fromEmail,
        to,
        subject,
        html,
      });

      if (error) {
        this.logger.error(
          `Resend API returned an error: ${JSON.stringify(error)}`,
        );
        throw new Error(error.message ?? 'Resend failed to send email');
      }

      this.logger.log(`Email sent to ${to} (id: ${data?.id})`);
      return { success: true, id: data?.id };
    } catch (error) {
      this.logger.error('Failed to send email', error as Error);
      throw error;
    }
  }

  /**
   * Convenience helper used by the chat module to email a conversation transcript.
   */
  async sendChatTranscript(
    to: string,
    sessionId: string,
    userMessage: string,
    aiReply: string,
  ) {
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

  /**
   * Used to notify a team/dev email whenever Sentry captures a critical error (optional hook).
   */
  async sendErrorAlert(to: string, errorMessage: string) {
    const html = `
      <div style="font-family: Arial, sans-serif;">
        <h2 style="color:#dc2626;">Application Error Alert</h2>
        <p>${escapeHtml(errorMessage)}</p>
      </div>
    `;
    return this.sendEmail(to, 'Application Error Alert', html);
  }
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

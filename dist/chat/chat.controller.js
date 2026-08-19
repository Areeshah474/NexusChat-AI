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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const chat_service_1 = require("./chat.service");
const email_service_1 = require("../email/email.service");
const send_message_dto_1 = require("./dto/send-message.dto");
const chat_response_dto_1 = require("./dto/chat-response.dto");
let ChatController = class ChatController {
    chatService;
    emailService;
    constructor(chatService, emailService) {
        this.chatService = chatService;
        this.emailService = emailService;
    }
    async sendMessage(dto) {
        const result = await this.chatService.sendMessage(dto.message, dto.sessionId);
        let emailSent = false;
        if (dto.emailTranscriptTo) {
            await this.emailService.sendChatTranscript(dto.emailTranscriptTo, result.sessionId, dto.message, result.reply);
            emailSent = true;
        }
        return { ...result, emailSent };
    }
    getHistory(sessionId) {
        return { sessionId, messages: this.chatService.getHistory(sessionId) };
    }
    clearSession(sessionId) {
        const deleted = this.chatService.clearSession(sessionId);
        return { sessionId, deleted };
    }
};
exports.ChatController = ChatController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
        summary: 'Send a message to the AI chatbot',
        description: 'Sends a user message to the configured OpenAI model and returns the reply. ' +
            'Pass a sessionId to continue a previous conversation, or omit it to start a new one. ' +
            'Optionally pass emailTranscriptTo to receive the exchange by email via Resend.',
    }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'AI reply generated successfully',
        type: chat_response_dto_1.ChatResponseDto,
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Validation error' }),
    (0, swagger_1.ApiResponse)({
        status: 500,
        description: 'AI provider or email provider error',
    }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_message_dto_1.SendMessageDto]),
    __metadata("design:returntype", Promise)
], ChatController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.Get)(':sessionId/history'),
    (0, swagger_1.ApiOperation)({ summary: 'Get the message history for a chat session' }),
    (0, swagger_1.ApiParam)({
        name: 'sessionId',
        description: 'The session id returned from POST /chat',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'List of messages for the session' }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "getHistory", null);
__decorate([
    (0, common_1.Delete)(':sessionId'),
    (0, common_1.HttpCode)(200),
    (0, swagger_1.ApiOperation)({ summary: 'Clear/delete a chat session' }),
    (0, swagger_1.ApiParam)({ name: 'sessionId', description: 'The session id to delete' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Whether the session existed and was deleted',
    }),
    __param(0, (0, common_1.Param)('sessionId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ChatController.prototype, "clearSession", null);
exports.ChatController = ChatController = __decorate([
    (0, swagger_1.ApiTags)('chat'),
    (0, common_1.Controller)('chat'),
    __metadata("design:paramtypes", [chat_service_1.ChatService,
        email_service_1.EmailService])
], ChatController);
//# sourceMappingURL=chat.controller.js.map
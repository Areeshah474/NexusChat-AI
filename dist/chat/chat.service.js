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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var ChatService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const openai_1 = __importDefault(require("openai"));
const crypto_1 = require("crypto");
const SYSTEM_PROMPT = 'You are a friendly, helpful AI assistant embedded in a NestJS demo application. Keep answers concise and clear.';
let ChatService = ChatService_1 = class ChatService {
    configService;
    logger = new common_1.Logger(ChatService_1.name);
    openai;
    model;
    sessions = new Map();
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('OPENAI_API_KEY');
        if (!apiKey) {
            this.logger.warn('OPENAI_API_KEY is not set. Chat requests will fail until it is configured in .env');
        }
        this.openai = new openai_1.default({ apiKey, baseURL: 'https://api.groq.com/openai/v1' });
        this.model =
            this.configService.get('OPENAI_MODEL') ?? 'llama-3.3-70b-versatile';
    }
    getOrCreateSession(sessionId) {
        if (sessionId && this.sessions.has(sessionId)) {
            return { id: sessionId, session: this.sessions.get(sessionId) };
        }
        const id = sessionId ?? (0, crypto_1.randomUUID)();
        const session = {
            messages: [{ role: 'system', content: SYSTEM_PROMPT }],
            createdAt: new Date(),
        };
        this.sessions.set(id, session);
        return { id, session };
    }
    async sendMessage(userMessage, sessionId) {
        const { id, session } = this.getOrCreateSession(sessionId);
        session.messages.push({ role: 'user', content: userMessage });
        try {
            const completion = await this.openai.chat.completions.create({
                model: this.model,
                messages: session.messages,
                temperature: 0.7,
                max_tokens: 500,
            });
            const reply = completion.choices[0]?.message?.content?.trim() ??
                "Sorry, I couldn't generate a response.";
            session.messages.push({ role: 'assistant', content: reply });
            return {
                sessionId: id,
                reply,
                messageCount: session.messages.length - 1,
            };
        }
        catch (error) {
            this.logger.error('OpenAI request failed', error);
            throw new common_1.InternalServerErrorException('Failed to get a response from the AI model. Please try again later.');
        }
    }
    getHistory(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session)
            return [];
        return session.messages.filter((m) => m.role !== 'system');
    }
    clearSession(sessionId) {
        return this.sessions.delete(sessionId);
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = ChatService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], ChatService);
//# sourceMappingURL=chat.service.js.map
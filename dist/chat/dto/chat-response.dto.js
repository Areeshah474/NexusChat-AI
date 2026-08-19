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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class ChatResponseDto {
    sessionId;
    reply;
    messageCount;
    emailSent;
}
exports.ChatResponseDto = ChatResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'The session id for this conversation' }),
    __metadata("design:type", String)
], ChatResponseDto.prototype, "sessionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: "The AI model's reply" }),
    __metadata("design:type", String)
], ChatResponseDto.prototype, "reply", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of messages stored for this session',
    }),
    __metadata("design:type", Number)
], ChatResponseDto.prototype, "messageCount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Whether a transcript email was sent',
        required: false,
    }),
    __metadata("design:type", Boolean)
], ChatResponseDto.prototype, "emailSent", void 0);
//# sourceMappingURL=chat-response.dto.js.map
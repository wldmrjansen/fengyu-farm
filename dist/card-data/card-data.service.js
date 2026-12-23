"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CardDataService = void 0;
const common_1 = require("@nestjs/common");
let CardDataService = class CardDataService {
    async buildCardData(_openId, _delegateToken) {
        return { __noServer: true };
    }
    async buildDyCardResponse(openId, delegateToken) {
        try {
            const payload = await this.buildCardData(openId, delegateToken);
            return {
                success: true,
                data: JSON.stringify(payload),
            };
        }
        catch (error) {
            if (error instanceof common_1.HttpException && error.getStatus() === 503)
                throw error;
            const message = error instanceof Error ? error.message : '获取卡片数据失败';
            console.error('[CardData] build failed:', error);
            return {
                success: false,
                data: JSON.stringify({ error: message }),
            };
        }
    }
};
exports.CardDataService = CardDataService;
exports.CardDataService = CardDataService = __decorate([
    (0, common_1.Injectable)()
], CardDataService);
//# sourceMappingURL=card-data.service.js.map
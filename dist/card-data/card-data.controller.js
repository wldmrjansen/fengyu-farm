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
exports.CardDataController = void 0;
const common_1 = require("@nestjs/common");
const card_data_service_1 = require("./card-data.service");
let CardDataController = class CardDataController {
    cardDataService;
    constructor(cardDataService) {
        this.cardDataService = cardDataService;
    }
    getDyCardData(openId, delegateToken) {
        return this.cardDataService.buildDyCardResponse(openId, delegateToken);
    }
};
exports.CardDataController = CardDataController;
__decorate([
    (0, common_1.All)('dy_card/data'),
    (0, common_1.HttpCode)(200),
    __param(0, (0, common_1.Headers)('x-tt-openid')),
    __param(1, (0, common_1.Headers)('x-dy-delegatetoken')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], CardDataController.prototype, "getDyCardData", null);
exports.CardDataController = CardDataController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [card_data_service_1.CardDataService])
], CardDataController);
//# sourceMappingURL=card-data.controller.js.map
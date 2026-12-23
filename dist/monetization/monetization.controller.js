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
exports.MonetizationController = void 0;
const common_1 = require("@nestjs/common");
const monetization_service_1 = require("./monetization.service");
let MonetizationController = class MonetizationController {
    service;
    constructor(service) {
        this.service = service;
    }
    login(body) {
        return this.service.login(body || {});
    }
    catalog() {
        return this.service.getCatalog();
    }
    entitlements(playerId) {
        return this.service.getEntitlements(playerId || 'player_guest');
    }
    createOrder(body) {
        return this.service.createOrder(body?.playerId || 'player_guest', body?.skuId);
    }
    verifyOrder(body) {
        return this.service.verifyOrder(body?.playerId || 'player_guest', body?.orderId);
    }
    adReward(body) {
        return this.service.claimAdReward(body?.playerId || 'player_guest', body?.rewardType);
    }
};
exports.MonetizationController = MonetizationController;
__decorate([
    (0, common_1.Post)('auth/login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "login", null);
__decorate([
    (0, common_1.Get)('shop/catalog'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "catalog", null);
__decorate([
    (0, common_1.Get)('shop/entitlements'),
    __param(0, (0, common_1.Query)('playerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "entitlements", null);
__decorate([
    (0, common_1.Post)('pay/create-order'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "createOrder", null);
__decorate([
    (0, common_1.Post)('pay/verify'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "verifyOrder", null);
__decorate([
    (0, common_1.Post)('ads/reward'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], MonetizationController.prototype, "adReward", null);
exports.MonetizationController = MonetizationController = __decorate([
    (0, common_1.Controller)('api'),
    __metadata("design:paramtypes", [monetization_service_1.MonetizationService])
], MonetizationController);
//# sourceMappingURL=monetization.controller.js.map
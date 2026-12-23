"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MonetizationModule = void 0;
const common_1 = require("@nestjs/common");
const json_store_service_1 = require("../store/json-store.service");
const monetization_controller_1 = require("./monetization.controller");
const monetization_service_1 = require("./monetization.service");
let MonetizationModule = class MonetizationModule {
};
exports.MonetizationModule = MonetizationModule;
exports.MonetizationModule = MonetizationModule = __decorate([
    (0, common_1.Module)({
        controllers: [monetization_controller_1.MonetizationController],
        providers: [json_store_service_1.JsonStoreService, monetization_service_1.MonetizationService],
    })
], MonetizationModule);
//# sourceMappingURL=monetization.module.js.map
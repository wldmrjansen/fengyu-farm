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
exports.SocialController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const social_service_1 = require("./social.service");
let SocialController = class SocialController {
    service;
    constructor(service) {
        this.service = service;
    }
    getProfile(req) {
        return this.service.getProfile(req.authPlayerId);
    }
    updateProfile(req, body) {
        return this.service.updateProfile({ ...(body || {}), playerId: req.authPlayerId });
    }
    myPlots(req) {
        return this.service.getMyPlots(req.authPlayerId);
    }
    visit(req, targetPlayerId) {
        return this.service.visitFarm(req.authPlayerId, targetPlayerId);
    }
    steal(req, body) {
        return this.service.stealPlot({ ...(body || {}), playerId: req.authPlayerId });
    }
    interact(req, body) {
        return this.service.interact({ ...(body || {}), playerId: req.authPlayerId });
    }
    activity(req) {
        return this.service.getActivity(req.authPlayerId);
    }
    activityRead(req, body) {
        return this.service.markActivityRead(req.authPlayerId, body?.ids);
    }
    friends(req) {
        return this.service.listFriends(req.authPlayerId);
    }
    request(req, body) {
        return this.service.requestFriend(req.authPlayerId, body?.inviteCode);
    }
    respond(req, body) {
        return this.service.respondFriend(req.authPlayerId, body || {});
    }
    remove(req, body) {
        return this.service.removeFriend(req.authPlayerId, body || {});
    }
    invite(req, code) {
        return this.service.invitePreview(code, req.authPlayerId);
    }
    invites(req) {
        return this.service.getInvites(req.authPlayerId);
    }
    bindInvite(req, body) {
        return this.service.bindInviter(req.authPlayerId, body?.inviteCode, body || {});
    }
    inviteProgress(req, body) {
        return this.service.syncInviteProgress(req.authPlayerId, body || {});
    }
    claimPerInvite(req) {
        return this.service.claimPerInvite(req.authPlayerId);
    }
    claimMilestone(req, body) {
        return this.service.claimMilestone(req.authPlayerId, body?.milestone);
    }
    claimInvitee(req) {
        return this.service.claimInviteeGift(req.authPlayerId);
    }
};
exports.SocialController = SocialController;
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Post)('profile'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('my-plots'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "myPlots", null);
__decorate([
    (0, common_1.Get)('visit'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('targetPlayerId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "visit", null);
__decorate([
    (0, common_1.Post)('steal'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "steal", null);
__decorate([
    (0, common_1.Post)('interact'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "interact", null);
__decorate([
    (0, common_1.Get)('activity'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "activity", null);
__decorate([
    (0, common_1.Post)('activity/read'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "activityRead", null);
__decorate([
    (0, common_1.Get)('friends'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "friends", null);
__decorate([
    (0, common_1.Post)('friends/request'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "request", null);
__decorate([
    (0, common_1.Post)('friends/respond'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "respond", null);
__decorate([
    (0, common_1.Post)('friends/remove'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)('invite/:code'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "invite", null);
__decorate([
    (0, common_1.Get)('invites'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "invites", null);
__decorate([
    (0, common_1.Post)('invites/bind'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "bindInvite", null);
__decorate([
    (0, common_1.Post)('invites/progress'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "inviteProgress", null);
__decorate([
    (0, common_1.Post)('invites/claim-per-invite'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "claimPerInvite", null);
__decorate([
    (0, common_1.Post)('invites/claim-milestone'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "claimMilestone", null);
__decorate([
    (0, common_1.Post)('invites/claim-invitee'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SocialController.prototype, "claimInvitee", null);
exports.SocialController = SocialController = __decorate([
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    (0, common_1.Controller)('api/social'),
    __metadata("design:paramtypes", [social_service_1.SocialService])
], SocialController);
//# sourceMappingURL=social.controller.js.map
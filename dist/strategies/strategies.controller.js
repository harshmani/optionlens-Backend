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
exports.StrategiesController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const strategy_dto_1 = require("./dto/strategy.dto");
const strategies_service_1 = require("./strategies.service");
let StrategiesController = class StrategiesController {
    constructor(strategiesService) {
        this.strategiesService = strategiesService;
    }
    presets() {
        return this.strategiesService.getPresets();
    }
    buildPreset(dto, req) {
        return this.strategiesService.buildPreset(dto, req.user.sub);
    }
    analyze(dto, req) {
        return this.strategiesService.analyze(dto, req.user.sub);
    }
    listAnalyses(req) {
        return this.strategiesService.listAnalyses(req.user.sub);
    }
    getAnalysis(id, req) {
        return this.strategiesService.getAnalysis(id, req.user.sub);
    }
    list(req) {
        return this.strategiesService.list(req.user.sub);
    }
    create(dto, req) {
        return this.strategiesService.create(dto, req.user.sub);
    }
    remove(id, req) {
        return this.strategiesService.remove(id, req.user.sub);
    }
};
exports.StrategiesController = StrategiesController;
__decorate([
    (0, common_1.Get)('presets'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "presets", null);
__decorate([
    (0, common_1.Post)('preset'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [strategy_dto_1.PresetStrategyDto, Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "buildPreset", null);
__decorate([
    (0, common_1.Post)('analyze'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [strategy_dto_1.AnalyzeStrategyDto, Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "analyze", null);
__decorate([
    (0, common_1.Get)('analyses'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "listAnalyses", null);
__decorate([
    (0, common_1.Get)('analyses/:id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "getAnalysis", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "list", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [strategy_dto_1.CreateStrategyDto, Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "create", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StrategiesController.prototype, "remove", null);
exports.StrategiesController = StrategiesController = __decorate([
    (0, common_1.Controller)('strategies'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __metadata("design:paramtypes", [strategies_service_1.StrategiesService])
], StrategiesController);
//# sourceMappingURL=strategies.controller.js.map
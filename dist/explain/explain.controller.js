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
exports.ExplainController = void 0;
const common_1 = require("@nestjs/common");
const auth_guard_1 = require("../auth/auth.guard");
const chains_service_1 = require("../chains/chains.service");
const strategies_service_1 = require("../strategies/strategies.service");
const explain_dto_1 = require("./dto/explain.dto");
const explain_interface_1 = require("./explain.interface");
let ExplainController = class ExplainController {
    constructor(explainService, strategiesService, chainsService) {
        this.explainService = explainService;
        this.strategiesService = strategiesService;
        this.chainsService = chainsService;
    }
    async explain(dto, req) {
        const analysis = await this.strategiesService.getAnalysis(dto.analysisId, req.user.sub);
        const chain = await this.chainsService.get(analysis.chainSnapshotId, req.user.sub);
        const result = await this.explainService.explain({
            strategyName: dto.strategyName ?? analysis.strategyName,
            symbol: chain.symbol,
            spot: analysis.spot,
            lotSize: analysis.lotSize,
            netPremium: analysis.netPremium,
            maxProfit: analysis.maxProfit,
            maxLoss: analysis.maxLoss,
            breakevens: analysis.breakevens,
            legs: analysis.legs,
            netGreeks: analysis.netGreeks,
        });
        await this.strategiesService.attachExplanation(dto.analysisId, req.user.sub, {
            text: result.explanation,
            provider: result.provider,
            model: result.model,
            generatedAt: new Date(),
        });
        return result;
    }
};
exports.ExplainController = ExplainController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [explain_dto_1.ExplainAnalysisDto, Object]),
    __metadata("design:returntype", Promise)
], ExplainController.prototype, "explain", null);
exports.ExplainController = ExplainController = __decorate([
    (0, common_1.Controller)('explain'),
    (0, common_1.UseGuards)(auth_guard_1.AuthGuard),
    __param(0, (0, common_1.Inject)(explain_interface_1.EXPLAIN_SERVICE)),
    __metadata("design:paramtypes", [Object, strategies_service_1.StrategiesService,
        chains_service_1.ChainsService])
], ExplainController);
//# sourceMappingURL=explain.controller.js.map
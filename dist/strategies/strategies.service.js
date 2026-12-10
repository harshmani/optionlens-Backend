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
exports.StrategiesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const typeorm_1 = require("@nestjs/typeorm");
const mongoose_2 = require("mongoose");
const typeorm_2 = require("typeorm");
const chains_service_1 = require("../chains/chains.service");
const engine_1 = require("../engine");
const strategy_leg_entity_1 = require("./entities/strategy-leg.entity");
const strategy_entity_1 = require("./entities/strategy.entity");
const analysis_snapshot_schema_1 = require("./schemas/analysis-snapshot.schema");
const PRESETS = {
    'Long straddle': [
        { side: 'BUY', type: 'CE', targetStrike: (s) => s, lots: 1 },
        { side: 'BUY', type: 'PE', targetStrike: (s) => s, lots: 1 },
    ],
    'Bull call spread': [
        { side: 'BUY', type: 'CE', targetStrike: (s) => s, lots: 1 },
        { side: 'SELL', type: 'CE', targetStrike: (s) => s + 200, lots: 1 },
    ],
    'Iron condor': [
        { side: 'BUY', type: 'PE', targetStrike: (s) => s - 400, lots: 1 },
        { side: 'SELL', type: 'PE', targetStrike: (s) => s - 200, lots: 1 },
        { side: 'SELL', type: 'CE', targetStrike: (s) => s + 200, lots: 1 },
        { side: 'BUY', type: 'CE', targetStrike: (s) => s + 400, lots: 1 },
    ],
};
let StrategiesService = class StrategiesService {
    constructor(strategiesRepo, legsRepo, analysisModel, chainsService) {
        this.strategiesRepo = strategiesRepo;
        this.legsRepo = legsRepo;
        this.analysisModel = analysisModel;
        this.chainsService = chainsService;
    }
    getPresets() {
        return Object.keys(PRESETS);
    }
    async buildPreset(dto, userId) {
        const template = PRESETS[dto.name];
        if (!template) {
            throw new common_1.BadRequestException('Unknown strategy preset.');
        }
        const chain = await this.chainsService.get(dto.chainSnapshotId, userId);
        const expiry = dto.expiry || chain.expiry;
        const usedKeys = new Set();
        const legs = template.map((tpl) => {
            const target = tpl.targetStrike(chain.spot);
            const candidates = chain.contracts
                .filter((c) => c.type === tpl.type &&
                c.expiry === expiry &&
                !usedKeys.has(`${c.type}:${c.strike}`))
                .sort((a, b) => Math.abs(a.strike - target) - Math.abs(b.strike - target));
            const chosen = candidates[0];
            if (!chosen) {
                throw new common_1.BadRequestException(`The selected chain does not have enough ${tpl.type} contracts for ${dto.name}.`);
            }
            usedKeys.add(`${chosen.type}:${chosen.strike}`);
            return {
                side: tpl.side,
                type: tpl.type,
                strike: chosen.strike,
                expiry: chosen.expiry,
                lots: tpl.lots,
                ltp: chosen.ltp,
            };
        });
        return {
            name: dto.name,
            chainSnapshotId: chain.id,
            legs,
        };
    }
    async create(dto, userId) {
        const chain = await this.chainsService.get(dto.chainSnapshotId, userId);
        const resolvedLegs = this.resolveLegsFromChain(dto.legs, chain.contracts);
        const strategy = this.strategiesRepo.create({
            userId,
            name: dto.name.trim() || 'Untitled Strategy',
            chainSnapshotId: chain.id,
            symbol: chain.symbol,
            legs: resolvedLegs.map((leg, index) => this.legsRepo.create({
                legOrder: index + 1,
                side: leg.side,
                type: leg.type,
                strike: leg.strike,
                expiry: leg.expiry,
                lots: leg.lots,
                ltp: leg.ltp,
            })),
        });
        const saved = await this.strategiesRepo.save(strategy);
        saved.legs.sort((a, b) => a.legOrder - b.legOrder);
        return saved;
    }
    async list(userId) {
        const items = await this.strategiesRepo.find({
            where: { userId },
            order: { createdAt: 'DESC' },
        });
        for (const s of items) {
            s.legs.sort((a, b) => a.legOrder - b.legOrder);
        }
        return items;
    }
    async remove(id, userId) {
        const result = await this.strategiesRepo.delete({ id, userId });
        if (!result.affected) {
            throw new common_1.NotFoundException('Saved strategy not found.');
        }
        return { deleted: true };
    }
    async analyze(dto, userId) {
        const chain = await this.chainsService.get(dto.chainSnapshotId, userId);
        const resolvedLegs = this.resolveLegsFromChain(dto.legs, chain.contracts);
        const ratePercent = dto.ratePercent ?? chain.riskFreeRatePercent;
        const ivShiftPoints = dto.ivShiftPoints ?? 0;
        const daysForward = dto.daysForward ?? 0;
        let result;
        try {
            result = (0, engine_1.analyzeStrategy)({
                legs: resolvedLegs,
                spot: chain.spot,
                lotSize: chain.lotSize,
                ratePercent,
                snapshotTime: chain.snapshotTime,
                ivShiftPoints,
                daysForward,
            });
        }
        catch (error) {
            throw new common_1.BadRequestException(error.message);
        }
        const shouldPersist = dto.persist !== false;
        let analysisId = null;
        if (shouldPersist) {
            const snapshot = await this.analysisModel.create({
                userId,
                chainSnapshotId: chain.id,
                strategyId: dto.strategyId ?? null,
                strategyName: dto.strategyName ?? null,
                ivShiftPoints,
                daysForward,
                result,
                explanation: null,
            });
            analysisId = snapshot._id.toString();
        }
        return {
            analysisId,
            chainSnapshotId: chain.id,
            symbol: chain.symbol,
            expiry: chain.expiry,
            strategyId: dto.strategyId ?? null,
            strategyName: dto.strategyName ?? null,
            ivShiftPoints,
            daysForward,
            ...result,
        };
    }
    async listAnalyses(userId) {
        const docs = await this.analysisModel
            .find({ userId })
            .sort({ createdAt: -1 })
            .limit(20)
            .exec();
        return docs.map((d) => this.serializeAnalysis(d));
    }
    async getAnalysis(analysisId, userId) {
        if (!mongoose_2.Types.ObjectId.isValid(analysisId)) {
            throw new common_1.BadRequestException('Invalid analysis snapshot ID.');
        }
        const doc = await this.analysisModel.findOne({ _id: analysisId, userId }).exec();
        if (!doc) {
            throw new common_1.NotFoundException('Analysis snapshot not found.');
        }
        return this.serializeAnalysis(doc);
    }
    async attachExplanation(analysisId, userId, explanation) {
        if (!mongoose_2.Types.ObjectId.isValid(analysisId)) {
            return;
        }
        await this.analysisModel
            .updateOne({ _id: analysisId, userId }, { $set: { explanation } })
            .exec();
    }
    resolveLegsFromChain(legs, contracts) {
        return legs.map((leg) => {
            const match = contracts.find((c) => c.strike === leg.strike && c.type === leg.type && c.expiry === leg.expiry);
            if (!match) {
                throw new common_1.BadRequestException(`Contract ${leg.type} ${leg.strike} (${leg.expiry}) was not found in the selected option chain.`);
            }
            return {
                side: leg.side,
                type: leg.type,
                strike: match.strike,
                expiry: match.expiry,
                lots: leg.lots,
                ltp: match.ltp,
            };
        });
    }
    serializeAnalysis(doc) {
        return {
            analysisId: doc._id.toString(),
            chainSnapshotId: doc.chainSnapshotId,
            strategyId: doc.strategyId,
            strategyName: doc.strategyName,
            ivShiftPoints: doc.ivShiftPoints,
            daysForward: doc.daysForward,
            explanation: doc.explanation,
            createdAt: doc.createdAt,
            ...doc.result,
        };
    }
};
exports.StrategiesService = StrategiesService;
exports.StrategiesService = StrategiesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(strategy_entity_1.StrategyEntity)),
    __param(1, (0, typeorm_1.InjectRepository)(strategy_leg_entity_1.StrategyLegEntity)),
    __param(2, (0, mongoose_1.InjectModel)(analysis_snapshot_schema_1.AnalysisSnapshot.name)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        mongoose_2.Model,
        chains_service_1.ChainsService])
], StrategiesService);
//# sourceMappingURL=strategies.service.js.map
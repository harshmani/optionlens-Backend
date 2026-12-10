"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StrategiesModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("../auth/auth.module");
const chains_module_1 = require("../chains/chains.module");
const strategy_leg_entity_1 = require("./entities/strategy-leg.entity");
const strategy_entity_1 = require("./entities/strategy.entity");
const analysis_snapshot_schema_1 = require("./schemas/analysis-snapshot.schema");
const strategies_controller_1 = require("./strategies.controller");
const strategies_service_1 = require("./strategies.service");
let StrategiesModule = class StrategiesModule {
};
exports.StrategiesModule = StrategiesModule;
exports.StrategiesModule = StrategiesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            chains_module_1.ChainsModule,
            typeorm_1.TypeOrmModule.forFeature([strategy_entity_1.StrategyEntity, strategy_leg_entity_1.StrategyLegEntity]),
            mongoose_1.MongooseModule.forFeature([{ name: analysis_snapshot_schema_1.AnalysisSnapshot.name, schema: analysis_snapshot_schema_1.AnalysisSnapshotSchema }]),
        ],
        controllers: [strategies_controller_1.StrategiesController],
        providers: [strategies_service_1.StrategiesService],
        exports: [strategies_service_1.StrategiesService],
    })
], StrategiesModule);
//# sourceMappingURL=strategies.module.js.map
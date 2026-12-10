"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const typeorm_1 = require("@nestjs/typeorm");
const auth_module_1 = require("./auth/auth.module");
const user_entity_1 = require("./auth/entities/user.entity");
const chains_module_1 = require("./chains/chains.module");
const option_chain_schema_1 = require("./chains/schemas/option-chain.schema");
const _1700000000000_InitialSchema_1 = require("./database/migrations/1700000000000-InitialSchema");
const explain_module_1 = require("./explain/explain.module");
const health_controller_1 = require("./health.controller");
const seed_service_1 = require("./seed.service");
const strategy_leg_entity_1 = require("./strategies/entities/strategy-leg.entity");
const strategy_entity_1 = require("./strategies/entities/strategy.entity");
const strategies_module_1 = require("./strategies/strategies.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forRootAsync({
                useFactory: () => ({
                    type: 'postgres',
                    url: process.env.DATABASE_URL || 'postgres://optionlens:optionlens@localhost:5432/optionlens',
                    entities: [user_entity_1.UserEntity, strategy_entity_1.StrategyEntity, strategy_leg_entity_1.StrategyLegEntity],
                    migrations: [_1700000000000_InitialSchema_1.InitialSchema1700000000000],
                    migrationsRun: true,
                    synchronize: false,
                    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
                }),
            }),
            mongoose_1.MongooseModule.forRoot(process.env.MONGODB_URI || 'mongodb://localhost:27017/optionlens'),
            typeorm_1.TypeOrmModule.forFeature([user_entity_1.UserEntity]),
            mongoose_1.MongooseModule.forFeature([
                { name: option_chain_schema_1.OptionChainSnapshot.name, schema: option_chain_schema_1.OptionChainSnapshotSchema },
            ]),
            auth_module_1.AuthModule,
            chains_module_1.ChainsModule,
            strategies_module_1.StrategiesModule,
            explain_module_1.ExplainModule,
        ],
        controllers: [health_controller_1.HealthController],
        providers: [seed_service_1.SeedService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppDataSource = void 0;
require("dotenv/config");
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../auth/entities/user.entity");
const strategy_entity_1 = require("../strategies/entities/strategy.entity");
const strategy_leg_entity_1 = require("../strategies/entities/strategy-leg.entity");
const _1700000000000_InitialSchema_1 = require("./migrations/1700000000000-InitialSchema");
exports.AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL || 'postgres://optionlens:optionlens@localhost:5432/optionlens',
    entities: [user_entity_1.UserEntity, strategy_entity_1.StrategyEntity, strategy_leg_entity_1.StrategyLegEntity],
    migrations: [_1700000000000_InitialSchema_1.InitialSchema1700000000000],
    synchronize: false,
});
//# sourceMappingURL=data-source.js.map
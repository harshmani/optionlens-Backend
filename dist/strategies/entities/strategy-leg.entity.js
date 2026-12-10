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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StrategyLegEntity = void 0;
const typeorm_1 = require("typeorm");
const strategy_entity_1 = require("./strategy.entity");
const numericTransformer = {
    to: (value) => value,
    from: (value) => (typeof value === 'string' ? parseFloat(value) : value),
};
let StrategyLegEntity = class StrategyLegEntity {
};
exports.StrategyLegEntity = StrategyLegEntity;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], StrategyLegEntity.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'strategy_id', type: 'uuid' }),
    __metadata("design:type", String)
], StrategyLegEntity.prototype, "strategyId", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => strategy_entity_1.StrategyEntity, (strategy) => strategy.legs, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'strategy_id' }),
    __metadata("design:type", strategy_entity_1.StrategyEntity)
], StrategyLegEntity.prototype, "strategy", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'leg_order', type: 'int' }),
    __metadata("design:type", Number)
], StrategyLegEntity.prototype, "legOrder", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 4 }),
    __metadata("design:type", String)
], StrategyLegEntity.prototype, "side", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 2 }),
    __metadata("design:type", String)
], StrategyLegEntity.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }),
    __metadata("design:type", Number)
], StrategyLegEntity.prototype, "strike", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], StrategyLegEntity.prototype, "expiry", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], StrategyLegEntity.prototype, "lots", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'numeric', precision: 12, scale: 2, transformer: numericTransformer }),
    __metadata("design:type", Number)
], StrategyLegEntity.prototype, "ltp", void 0);
exports.StrategyLegEntity = StrategyLegEntity = __decorate([
    (0, typeorm_1.Entity)('strategy_legs')
], StrategyLegEntity);
//# sourceMappingURL=strategy-leg.entity.js.map
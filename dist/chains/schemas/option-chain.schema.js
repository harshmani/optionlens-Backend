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
exports.OptionChainSnapshotSchema = exports.OptionChainSnapshot = exports.ChainContractItem = void 0;
const mongoose_1 = require("@nestjs/mongoose");
let ChainContractItem = class ChainContractItem {
};
exports.ChainContractItem = ChainContractItem;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ChainContractItem.prototype, "symbol", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ChainContractItem.prototype, "expiry", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ChainContractItem.prototype, "strike", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['CE', 'PE'] }),
    __metadata("design:type", String)
], ChainContractItem.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ChainContractItem.prototype, "ltp", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ChainContractItem.prototype, "bid", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ChainContractItem.prototype, "ask", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], ChainContractItem.prototype, "oi", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: ['OK', 'UNAVAILABLE'] }),
    __metadata("design:type", String)
], ChainContractItem.prototype, "ivStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: null }),
    __metadata("design:type", Object)
], ChainContractItem.prototype, "iv", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: null }),
    __metadata("design:type", Object)
], ChainContractItem.prototype, "ivReason", void 0);
exports.ChainContractItem = ChainContractItem = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], ChainContractItem);
const ChainContractItemSchema = mongoose_1.SchemaFactory.createForClass(ChainContractItem);
let OptionChainSnapshot = class OptionChainSnapshot {
};
exports.OptionChainSnapshot = OptionChainSnapshot;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], OptionChainSnapshot.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], OptionChainSnapshot.prototype, "symbol", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], OptionChainSnapshot.prototype, "expiry", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], OptionChainSnapshot.prototype, "spot", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], OptionChainSnapshot.prototype, "lotSize", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Number)
], OptionChainSnapshot.prototype, "riskFreeRatePercent", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], OptionChainSnapshot.prototype, "snapshotTime", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [ChainContractItemSchema], required: true }),
    __metadata("design:type", Array)
], OptionChainSnapshot.prototype, "contracts", void 0);
exports.OptionChainSnapshot = OptionChainSnapshot = __decorate([
    (0, mongoose_1.Schema)({ collection: 'option_chain_snapshots', timestamps: true })
], OptionChainSnapshot);
exports.OptionChainSnapshotSchema = mongoose_1.SchemaFactory.createForClass(OptionChainSnapshot);
//# sourceMappingURL=option-chain.schema.js.map
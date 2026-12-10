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
exports.AnalysisSnapshotSchema = exports.AnalysisSnapshot = exports.ExplanationRecord = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ExplanationRecord = class ExplanationRecord {
};
exports.ExplanationRecord = ExplanationRecord;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExplanationRecord.prototype, "text", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExplanationRecord.prototype, "provider", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExplanationRecord.prototype, "model", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], ExplanationRecord.prototype, "generatedAt", void 0);
exports.ExplanationRecord = ExplanationRecord = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], ExplanationRecord);
const ExplanationRecordSchema = mongoose_1.SchemaFactory.createForClass(ExplanationRecord);
let AnalysisSnapshot = class AnalysisSnapshot {
};
exports.AnalysisSnapshot = AnalysisSnapshot;
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], AnalysisSnapshot.prototype, "userId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], AnalysisSnapshot.prototype, "chainSnapshotId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: null }),
    __metadata("design:type", Object)
], AnalysisSnapshot.prototype, "strategyId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, default: null }),
    __metadata("design:type", Object)
], AnalysisSnapshot.prototype, "strategyName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], AnalysisSnapshot.prototype, "ivShiftPoints", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 0 }),
    __metadata("design:type", Number)
], AnalysisSnapshot.prototype, "daysForward", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.Mixed, required: true }),
    __metadata("design:type", Object)
], AnalysisSnapshot.prototype, "result", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: ExplanationRecordSchema, default: null }),
    __metadata("design:type", Object)
], AnalysisSnapshot.prototype, "explanation", void 0);
exports.AnalysisSnapshot = AnalysisSnapshot = __decorate([
    (0, mongoose_1.Schema)({ collection: 'analysis_snapshots', timestamps: true })
], AnalysisSnapshot);
exports.AnalysisSnapshotSchema = mongoose_1.SchemaFactory.createForClass(AnalysisSnapshot);
//# sourceMappingURL=analysis-snapshot.schema.js.map
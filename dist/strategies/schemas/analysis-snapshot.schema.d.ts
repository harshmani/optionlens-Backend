import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { StrategyAnalysisResult } from '../../engine';
export type AnalysisSnapshotDocument = HydratedDocument<AnalysisSnapshot>;
export declare class ExplanationRecord {
    text: string;
    provider: string;
    model: string;
    generatedAt: Date;
}
export declare class AnalysisSnapshot {
    userId: string;
    chainSnapshotId: string;
    strategyId: string | null;
    strategyName: string | null;
    ivShiftPoints: number;
    daysForward: number;
    result: StrategyAnalysisResult;
    explanation: ExplanationRecord | null;
    createdAt?: Date;
    updatedAt?: Date;
}
export declare const AnalysisSnapshotSchema: MongooseSchema<AnalysisSnapshot, import("mongoose").Model<AnalysisSnapshot, any, any, any, import("mongoose").Document<unknown, any, AnalysisSnapshot, any, {}> & AnalysisSnapshot & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AnalysisSnapshot, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<AnalysisSnapshot>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<AnalysisSnapshot> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;

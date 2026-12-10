import { HydratedDocument } from 'mongoose';
export type OptionChainDocument = HydratedDocument<OptionChainSnapshot>;
export declare class ChainContractItem {
    symbol: string;
    expiry: string;
    strike: number;
    type: 'CE' | 'PE';
    ltp: number;
    bid: number;
    ask: number;
    oi: number;
    ivStatus: 'OK' | 'UNAVAILABLE';
    iv: number | null;
    ivReason: string | null;
}
export declare class OptionChainSnapshot {
    userId: string;
    symbol: string;
    expiry: string;
    spot: number;
    lotSize: number;
    riskFreeRatePercent: number;
    snapshotTime: string;
    contracts: ChainContractItem[];
    createdAt?: Date;
    updatedAt?: Date;
}
export declare const OptionChainSnapshotSchema: import("mongoose").Schema<OptionChainSnapshot, import("mongoose").Model<OptionChainSnapshot, any, any, any, import("mongoose").Document<unknown, any, OptionChainSnapshot, any, {}> & OptionChainSnapshot & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, OptionChainSnapshot, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<OptionChainSnapshot>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<OptionChainSnapshot> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;

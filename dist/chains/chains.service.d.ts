import { Model } from 'mongoose';
import { UploadChainDto } from './dto/upload-chain.dto';
import { OptionChainDocument } from './schemas/option-chain.schema';
export interface CsvRowError {
    row: number;
    symbol: string;
    expiry: string;
    strike: string | number;
    type: string;
    errors: string[];
}
export declare class ChainsService {
    private readonly chainModel;
    constructor(chainModel: Model<OptionChainDocument>);
    getDefaultRatePercent(): number;
    upload(file: Express.Multer.File | undefined, dto: UploadChainDto, userId: string): Promise<{
        id: string;
        symbol: string;
        expiry: string;
        spot: number;
        lotSize: number;
        riskFreeRatePercent: number;
        snapshotTime: string;
        contracts: import("./schemas/option-chain.schema").ChainContractItem[];
        createdAt: Date | undefined;
    }>;
    list(userId: string): Promise<{
        id: string;
        symbol: string;
        expiry: string;
        spot: number;
        lotSize: number;
        riskFreeRatePercent: number;
        snapshotTime: string;
        contracts: import("./schemas/option-chain.schema").ChainContractItem[];
        createdAt: Date | undefined;
    }[]>;
    get(id: string, userId: string): Promise<{
        id: string;
        symbol: string;
        expiry: string;
        spot: number;
        lotSize: number;
        riskFreeRatePercent: number;
        snapshotTime: string;
        contracts: import("./schemas/option-chain.schema").ChainContractItem[];
        createdAt: Date | undefined;
    }>;
    remove(id: string, userId: string): Promise<{
        deleted: boolean;
    }>;
    private serializeChain;
}

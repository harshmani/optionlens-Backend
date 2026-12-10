import { AuthenticatedRequest } from '../auth/auth.guard';
import { ChainsService } from './chains.service';
import { UploadChainDto } from './dto/upload-chain.dto';
export declare class ChainsController {
    private readonly chainsService;
    constructor(chainsService: ChainsService);
    upload(file: Express.Multer.File | undefined, dto: UploadChainDto, req: AuthenticatedRequest): Promise<{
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
    list(req: AuthenticatedRequest): Promise<{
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
    get(id: string, req: AuthenticatedRequest): Promise<{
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
    remove(id: string, req: AuthenticatedRequest): Promise<{
        deleted: boolean;
    }>;
}

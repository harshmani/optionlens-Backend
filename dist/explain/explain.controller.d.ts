import { AuthenticatedRequest } from '../auth/auth.guard';
import { ChainsService } from '../chains/chains.service';
import { StrategiesService } from '../strategies/strategies.service';
import { ExplainAnalysisDto } from './dto/explain.dto';
import { ExplainService } from './explain.interface';
export declare class ExplainController {
    private readonly explainService;
    private readonly strategiesService;
    private readonly chainsService;
    constructor(explainService: ExplainService, strategiesService: StrategiesService, chainsService: ChainsService);
    explain(dto: ExplainAnalysisDto, req: AuthenticatedRequest): Promise<import("./explain.interface").ExplainStrategyResult>;
}

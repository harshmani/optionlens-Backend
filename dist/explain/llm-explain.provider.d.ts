import { ExplainService, ExplainStrategyInput, ExplainStrategyResult } from './explain.interface';
export declare class LlmExplainProvider implements ExplainService {
    private readonly logger;
    explain(input: ExplainStrategyInput): Promise<ExplainStrategyResult>;
    private callOpenAiCompatible;
    private callGemini;
}

import { ExplainService, ExplainStrategyInput, ExplainStrategyResult } from './explain.interface';
export declare class MockExplainProvider implements ExplainService {
    explain(input: ExplainStrategyInput): Promise<ExplainStrategyResult>;
}

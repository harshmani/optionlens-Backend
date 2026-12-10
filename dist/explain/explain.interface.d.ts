import { AnalyzedLeg, NetGreeksResult } from '../engine';
export declare const EXPLAIN_SERVICE: unique symbol;
export interface ExplainStrategyInput {
    strategyName: string | null;
    symbol: string;
    spot: number;
    lotSize: number;
    netPremium: number;
    maxProfit: number | 'Unlimited';
    maxLoss: number | 'Unlimited';
    breakevens: number[];
    legs: AnalyzedLeg[];
    netGreeks: NetGreeksResult;
}
export interface ExplainStrategyResult {
    explanation: string;
    provider: 'mock' | 'openai' | 'gemini';
    model: string;
}
export interface ExplainService {
    explain(input: ExplainStrategyInput): Promise<ExplainStrategyResult>;
}

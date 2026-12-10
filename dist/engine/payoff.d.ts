import { OptionType, StrategyAnalysisInput, StrategyAnalysisResult, StrategyLegInput } from './types';
export declare function roundTo(value: number, decimals: number): number;
export declare function round2(value: number): number;
export declare function legIntrinsic(type: OptionType, spot: number, strike: number): number;
export declare function expiryPnlAtSpot(legs: readonly StrategyLegInput[], spotAtExpiry: number, lotSize: number): number;
export declare function calculateExactExpiryMetrics(legs: readonly StrategyLegInput[], lotSize: number): {
    netPremium: number;
    maxProfit: number | 'Unlimited';
    maxLoss: number | 'Unlimited';
    breakevens: number[];
};
export declare function analyzeStrategy(input: StrategyAnalysisInput): StrategyAnalysisResult;

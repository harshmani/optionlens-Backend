export declare class StrategyLegDto {
    side: 'BUY' | 'SELL';
    type: 'CE' | 'PE';
    strike: number;
    expiry: string;
    lots: number;
}
export declare class CreateStrategyDto {
    name: string;
    chainSnapshotId: string;
    legs: StrategyLegDto[];
}
export declare class PresetStrategyDto {
    name: 'Long straddle' | 'Bull call spread' | 'Iron condor';
    chainSnapshotId: string;
    expiry?: string;
}
export declare class AnalyzeStrategyDto {
    chainSnapshotId: string;
    strategyId?: string;
    strategyName?: string;
    ratePercent?: number;
    ivShiftPoints?: number;
    daysForward?: number;
    persist?: boolean;
    legs: StrategyLegDto[];
}

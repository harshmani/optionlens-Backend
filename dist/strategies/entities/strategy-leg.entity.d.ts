import { StrategyEntity } from './strategy.entity';
export declare class StrategyLegEntity {
    id: string;
    strategyId: string;
    strategy: StrategyEntity;
    legOrder: number;
    side: 'BUY' | 'SELL';
    type: 'CE' | 'PE';
    strike: number;
    expiry: string;
    lots: number;
    ltp: number;
}

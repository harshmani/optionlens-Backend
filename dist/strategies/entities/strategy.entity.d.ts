import { UserEntity } from '../../auth/entities/user.entity';
import { StrategyLegEntity } from './strategy-leg.entity';
export declare class StrategyEntity {
    id: string;
    userId: string;
    user: UserEntity;
    name: string;
    chainSnapshotId: string;
    symbol: string;
    createdAt: Date;
    legs: StrategyLegEntity[];
}

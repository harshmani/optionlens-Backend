import { StrategyEntity } from '../../strategies/entities/strategy.entity';
export declare class UserEntity {
    id: string;
    email: string;
    passwordHash: string;
    createdAt: Date;
    strategies: StrategyEntity[];
}

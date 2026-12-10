import { OnApplicationBootstrap } from '@nestjs/common';
import { Model } from 'mongoose';
import { Repository } from 'typeorm';
import { UserEntity } from './auth/entities/user.entity';
import { OptionChainDocument } from './chains/schemas/option-chain.schema';
export declare class SeedService implements OnApplicationBootstrap {
    private readonly usersRepo;
    private readonly chainModel;
    private readonly logger;
    constructor(usersRepo: Repository<UserEntity>, chainModel: Model<OptionChainDocument>);
    onApplicationBootstrap(): Promise<void>;
}

import { OnModuleInit } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { CredentialsDto } from './dto/auth.dto';
import { UserEntity } from './entities/user.entity';
export declare const DEMO_USER_EMAIL = "demo@optionlens.in";
export declare const DEMO_USER_PASSWORD = "Demo@1234";
export declare class AuthService implements OnModuleInit {
    private readonly users;
    private readonly jwt;
    private readonly logger;
    constructor(users: Repository<UserEntity>, jwt: JwtService);
    onModuleInit(): Promise<void>;
    private issueToken;
    signup(dto: CredentialsDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
        };
    }>;
    login(dto: CredentialsDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
        };
    }>;
    me(userId: string): Promise<{
        id: string;
        email: string;
    }>;
}

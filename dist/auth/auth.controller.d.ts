import { AuthenticatedRequest } from './auth.guard';
import { AuthService } from './auth.service';
import { CredentialsDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    me(req: AuthenticatedRequest): Promise<{
        id: string;
        email: string;
    }>;
}

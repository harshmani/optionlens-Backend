"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = exports.DEMO_USER_PASSWORD = exports.DEMO_USER_EMAIL = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const typeorm_1 = require("@nestjs/typeorm");
const bcrypt = require("bcrypt");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
exports.DEMO_USER_EMAIL = 'demo@optionlens.in';
exports.DEMO_USER_PASSWORD = 'Demo@1234';
let AuthService = AuthService_1 = class AuthService {
    constructor(users, jwt) {
        this.users = users;
        this.jwt = jwt;
        this.logger = new common_1.Logger(AuthService_1.name);
    }
    async onModuleInit() {
        try {
            const existing = await this.users.findOne({ where: { email: exports.DEMO_USER_EMAIL } });
            if (!existing) {
                const passwordHash = await bcrypt.hash(exports.DEMO_USER_PASSWORD, 10);
                await this.users.save(this.users.create({ email: exports.DEMO_USER_EMAIL, passwordHash }));
                this.logger.log(`Seeded demo account: ${exports.DEMO_USER_EMAIL}`);
            }
        }
        catch (error) {
            this.logger.warn(`Could not seed demo user on startup: ${error.message}`);
        }
    }
    async issueToken(user) {
        const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
        return {
            accessToken,
            user: { id: user.id, email: user.email },
        };
    }
    async signup(dto) {
        const email = dto.email.trim().toLowerCase();
        const existing = await this.users.findOne({ where: { email } });
        if (existing) {
            throw new common_1.ConflictException('An account with this email already exists.');
        }
        const passwordHash = await bcrypt.hash(dto.password, 12);
        const user = this.users.create({ email, passwordHash });
        try {
            await this.users.save(user);
        }
        catch {
            throw new common_1.ConflictException('An account with this email already exists.');
        }
        return this.issueToken(user);
    }
    async login(dto) {
        const email = dto.email.trim().toLowerCase();
        const user = await this.users
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', { email })
            .getOne();
        if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
            throw new common_1.UnauthorizedException('Email or password is incorrect.');
        }
        return this.issueToken(user);
    }
    async me(userId) {
        const user = await this.users.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.UnauthorizedException('User account no longer exists.');
        }
        return { id: user.id, email: user.email };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map
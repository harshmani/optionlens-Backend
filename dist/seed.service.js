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
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const typeorm_1 = require("@nestjs/typeorm");
const mongoose_2 = require("mongoose");
const typeorm_2 = require("typeorm");
const auth_service_1 = require("./auth/auth.service");
const user_entity_1 = require("./auth/entities/user.entity");
const option_chain_schema_1 = require("./chains/schemas/option-chain.schema");
const engine_1 = require("./engine");
const DEMO_SNAPSHOT_TIME = '2026-12-08T10:00';
const DEMO_EXPIRY = '2026-12-31';
const DEMO_SPOT = 24800;
const DEMO_LOT_SIZE = 75;
const DEMO_RATE_PERCENT = 6.5;
const DEMO_CONTRACTS_RAW = [
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24400, type: 'CE', ltp: 615, bid: 612, ask: 618, oi: 152340 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24400, type: 'PE', ltp: 145, bid: 143, ask: 147, oi: 287110 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24600, type: 'CE', ltp: 465, bid: 462, ask: 468, oi: 134880 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24600, type: 'PE', ltp: 192, bid: 190, ask: 194, oi: 201455 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24800, type: 'CE', ltp: 335, bid: 333, ask: 337, oi: 466215 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 24800, type: 'PE', ltp: 256, bid: 254, ask: 258, oi: 492833 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 25000, type: 'CE', ltp: 228, bid: 226, ask: 230, oi: 308120 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 25000, type: 'PE', ltp: 342, bid: 340, ask: 344, oi: 128909 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 25200, type: 'CE', ltp: 145, bid: 143, ask: 147, oi: 271842 },
    { symbol: 'NIFTY', expiry: DEMO_EXPIRY, strike: 25200, type: 'PE', ltp: 452, bid: 449, ask: 455, oi: 102345 },
];
let SeedService = SeedService_1 = class SeedService {
    constructor(usersRepo, chainModel) {
        this.usersRepo = usersRepo;
        this.chainModel = chainModel;
        this.logger = new common_1.Logger(SeedService_1.name);
    }
    async onApplicationBootstrap() {
        try {
            const demoUser = await this.usersRepo.findOne({ where: { email: auth_service_1.DEMO_USER_EMAIL } });
            if (!demoUser)
                return;
            const existingCount = await this.chainModel.countDocuments({ userId: demoUser.id }).exec();
            if (existingCount > 0)
                return;
            const T = (0, engine_1.timeToExpiryYears)(DEMO_SNAPSHOT_TIME, DEMO_EXPIRY);
            const rate = DEMO_RATE_PERCENT / 100;
            const contracts = DEMO_CONTRACTS_RAW.map((row) => {
                const ivRes = (0, engine_1.solveImpliedVolatility)(row.type, row.ltp, DEMO_SPOT, row.strike, T, rate);
                return {
                    ...row,
                    ivStatus: ivRes.status,
                    iv: ivRes.status === 'OK' ? (0, engine_1.roundTo)(ivRes.iv, 4) : null,
                    ivReason: ivRes.status === 'UNAVAILABLE' ? ivRes.reason : null,
                };
            });
            await this.chainModel.create({
                userId: demoUser.id,
                symbol: 'NIFTY',
                expiry: DEMO_EXPIRY,
                spot: DEMO_SPOT,
                lotSize: DEMO_LOT_SIZE,
                riskFreeRatePercent: DEMO_RATE_PERCENT,
                snapshotTime: DEMO_SNAPSHOT_TIME,
                contracts,
            });
            this.logger.log(`Seeded sample NIFTY option chain snapshot for ${auth_service_1.DEMO_USER_EMAIL}`);
        }
        catch (error) {
            this.logger.warn(`Demo chain seed skipped: ${error.message}`);
        }
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.UserEntity)),
    __param(1, (0, mongoose_1.InjectModel)(option_chain_schema_1.OptionChainSnapshot.name)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        mongoose_2.Model])
], SeedService);
//# sourceMappingURL=seed.service.js.map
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChainsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const sync_1 = require("csv-parse/sync");
const mongoose_2 = require("mongoose");
const engine_1 = require("../engine");
const option_chain_schema_1 = require("./schemas/option-chain.schema");
const REQUIRED_HEADERS = ['symbol', 'expiry', 'strike', 'type', 'ltp', 'bid', 'ask', 'oi'];
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;
let ChainsService = class ChainsService {
    constructor(chainModel) {
        this.chainModel = chainModel;
    }
    getDefaultRatePercent() {
        const parsed = Number(process.env.RISK_FREE_RATE_PERCENT ?? '6.5');
        return Number.isFinite(parsed) ? parsed : 6.5;
    }
    async upload(file, dto, userId) {
        if (!file) {
            throw new common_1.BadRequestException('Choose a CSV file to upload.');
        }
        const ratePercent = dto.ratePercent ?? this.getDefaultRatePercent();
        const rate = ratePercent / 100;
        let records;
        try {
            records = (0, sync_1.parse)(file.buffer.toString('utf8'), {
                columns: true,
                skip_empty_lines: true,
                trim: true,
                bom: true,
                relax_column_count: false,
            });
        }
        catch (error) {
            throw new common_1.BadRequestException({
                message: 'CSV could not be parsed.',
                details: error.message,
            });
        }
        if (!records.length) {
            throw new common_1.BadRequestException('The CSV file contains no option rows.');
        }
        const headers = Object.keys(records[0] ?? {});
        const missing = REQUIRED_HEADERS.filter((h) => !headers.includes(h));
        if (missing.length > 0) {
            throw new common_1.BadRequestException({
                message: 'CSV is missing required columns.',
                required: REQUIRED_HEADERS,
                missing,
            });
        }
        const seen = new Map();
        const rowErrors = [];
        const contracts = [];
        const firstSymbol = String(records[0]?.symbol ?? '')
            .trim()
            .toUpperCase();
        const firstExpiry = String(records[0]?.expiry ?? '').trim();
        records.forEach((row, index) => {
            const rowNumber = index + 2;
            const symbol = String(row.symbol ?? '')
                .trim()
                .toUpperCase();
            const expiry = String(row.expiry ?? '').trim();
            const typeRaw = String(row.type ?? '')
                .trim()
                .toUpperCase();
            const strike = Number(row.strike);
            const ltp = Number(row.ltp);
            const bid = Number(row.bid);
            const ask = Number(row.ask);
            const oi = Number(row.oi);
            const errors = [];
            if (!symbol) {
                errors.push('symbol is required');
            }
            else if (symbol !== firstSymbol) {
                errors.push(`symbol must match the first row (${firstSymbol})`);
            }
            const parsedExpiry = new Date(`${expiry}T00:00:00Z`);
            if (!DATE_ONLY_REGEX.test(expiry) ||
                !Number.isFinite(parsedExpiry.getTime()) ||
                parsedExpiry.toISOString().slice(0, 10) !== expiry) {
                errors.push('expiry must be a valid calendar date in YYYY-MM-DD format');
            }
            else if (expiry !== firstExpiry) {
                errors.push(`all rows in one snapshot must share the same expiry (${firstExpiry})`);
            }
            if (typeRaw !== 'CE' && typeRaw !== 'PE') {
                errors.push('type must be CE or PE');
            }
            const numericFields = [
                ['strike', strike],
                ['ltp', ltp],
                ['bid', bid],
                ['ask', ask],
                ['oi', oi],
            ];
            for (const [name, val] of numericFields) {
                if (!Number.isFinite(val)) {
                    errors.push(`${name} must be a finite number`);
                }
                else if (val < 0) {
                    errors.push(`${name} cannot be negative`);
                }
            }
            if (Number.isFinite(strike) && strike <= 0) {
                errors.push('strike must be greater than zero');
            }
            if (Number.isFinite(bid) && Number.isFinite(ask) && bid > ask) {
                errors.push('bid cannot be greater than ask');
            }
            if (Number.isFinite(strike) && (typeRaw === 'CE' || typeRaw === 'PE')) {
                const key = `${strike}:${typeRaw}`;
                if (seen.has(key)) {
                    errors.push(`duplicate strike + type (first seen on row ${seen.get(key)})`);
                }
                else {
                    seen.set(key, rowNumber);
                }
            }
            let T = 0;
            if (DATE_ONLY_REGEX.test(expiry) && errors.length === 0) {
                try {
                    T = (0, engine_1.timeToExpiryYears)(dto.snapshotTime, expiry);
                }
                catch (error) {
                    errors.push(error.message);
                }
            }
            if (errors.length > 0) {
                rowErrors.push({
                    row: rowNumber,
                    symbol,
                    expiry,
                    strike: Number.isFinite(strike) ? strike : (row.strike ?? ''),
                    type: typeRaw,
                    errors,
                });
                return;
            }
            const optionType = typeRaw;
            const ivResult = (0, engine_1.solveImpliedVolatility)(optionType, ltp, dto.spot, strike, T, rate);
            contracts.push({
                symbol,
                expiry,
                strike,
                type: optionType,
                ltp,
                bid,
                ask,
                oi,
                ivStatus: ivResult.status,
                iv: ivResult.status === 'OK' ? (0, engine_1.roundTo)(ivResult.iv, 4) : null,
                ivReason: ivResult.status === 'UNAVAILABLE' ? ivResult.reason : null,
            });
        });
        if (rowErrors.length > 0) {
            throw new common_1.BadRequestException({
                message: `${rowErrors.length} invalid row(s) found. Upload rejected and nothing was saved.`,
                rowErrors,
            });
        }
        const sortedContracts = contracts.sort((a, b) => a.strike !== b.strike ? a.strike - b.strike : a.type.localeCompare(b.type));
        const created = await this.chainModel.create({
            userId,
            symbol: sortedContracts[0].symbol,
            expiry: sortedContracts[0].expiry,
            spot: dto.spot,
            lotSize: dto.lotSize,
            riskFreeRatePercent: ratePercent,
            snapshotTime: dto.snapshotTime,
            contracts: sortedContracts,
        });
        return this.serializeChain(created);
    }
    async list(userId) {
        const docs = await this.chainModel.find({ userId }).sort({ createdAt: -1 }).exec();
        return docs.map((d) => this.serializeChain(d));
    }
    async get(id, userId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid chain snapshot ID.');
        }
        const doc = await this.chainModel.findOne({ _id: id, userId }).exec();
        if (!doc) {
            throw new common_1.NotFoundException('Option chain snapshot not found.');
        }
        return this.serializeChain(doc);
    }
    async remove(id, userId) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid chain snapshot ID.');
        }
        const res = await this.chainModel.deleteOne({ _id: id, userId }).exec();
        if (!res.deletedCount) {
            throw new common_1.NotFoundException('Option chain snapshot not found.');
        }
        return { deleted: true };
    }
    serializeChain(doc) {
        return {
            id: doc._id.toString(),
            symbol: doc.symbol,
            expiry: doc.expiry,
            spot: doc.spot,
            lotSize: doc.lotSize,
            riskFreeRatePercent: doc.riskFreeRatePercent,
            snapshotTime: doc.snapshotTime,
            contracts: doc.contracts,
            createdAt: doc.createdAt,
        };
    }
};
exports.ChainsService = ChainsService;
exports.ChainsService = ChainsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(option_chain_schema_1.OptionChainSnapshot.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], ChainsService);
//# sourceMappingURL=chains.service.js.map
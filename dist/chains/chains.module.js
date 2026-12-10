"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChainsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const auth_module_1 = require("../auth/auth.module");
const chains_controller_1 = require("./chains.controller");
const chains_service_1 = require("./chains.service");
const option_chain_schema_1 = require("./schemas/option-chain.schema");
let ChainsModule = class ChainsModule {
};
exports.ChainsModule = ChainsModule;
exports.ChainsModule = ChainsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            auth_module_1.AuthModule,
            mongoose_1.MongooseModule.forFeature([
                { name: option_chain_schema_1.OptionChainSnapshot.name, schema: option_chain_schema_1.OptionChainSnapshotSchema },
            ]),
        ],
        controllers: [chains_controller_1.ChainsController],
        providers: [chains_service_1.ChainsService],
        exports: [chains_service_1.ChainsService, mongoose_1.MongooseModule],
    })
], ChainsModule);
//# sourceMappingURL=chains.module.js.map
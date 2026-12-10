"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExplainModule = void 0;
const common_1 = require("@nestjs/common");
const auth_module_1 = require("../auth/auth.module");
const chains_module_1 = require("../chains/chains.module");
const strategies_module_1 = require("../strategies/strategies.module");
const explain_controller_1 = require("./explain.controller");
const explain_interface_1 = require("./explain.interface");
const llm_explain_provider_1 = require("./llm-explain.provider");
const mock_explain_provider_1 = require("./mock-explain.provider");
let ExplainModule = class ExplainModule {
};
exports.ExplainModule = ExplainModule;
exports.ExplainModule = ExplainModule = __decorate([
    (0, common_1.Module)({
        imports: [auth_module_1.AuthModule, strategies_module_1.StrategiesModule, chains_module_1.ChainsModule],
        controllers: [explain_controller_1.ExplainController],
        providers: [
            mock_explain_provider_1.MockExplainProvider,
            llm_explain_provider_1.LlmExplainProvider,
            {
                provide: explain_interface_1.EXPLAIN_SERVICE,
                inject: [mock_explain_provider_1.MockExplainProvider, llm_explain_provider_1.LlmExplainProvider],
                useFactory: (mock, llm) => {
                    const logger = new common_1.Logger('ExplainModule');
                    const configured = (process.env.LLM_PROVIDER || 'mock').toLowerCase();
                    const hasKey = Boolean(process.env.LLM_API_KEY?.trim());
                    if (configured !== 'mock' && hasKey) {
                        logger.log(`Using real LLM explain provider (${configured})`);
                        return llm;
                    }
                    if (configured !== 'mock' && !hasKey) {
                        logger.warn(`LLM_PROVIDER=${configured} requested without LLM_API_KEY; falling back to MockExplainProvider.`);
                    }
                    else {
                        logger.log('Using MockExplainProvider (LLM_PROVIDER=mock)');
                    }
                    return mock;
                },
            },
        ],
    })
], ExplainModule);
//# sourceMappingURL=explain.module.js.map
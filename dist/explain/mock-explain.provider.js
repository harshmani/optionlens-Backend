"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockExplainProvider = void 0;
const common_1 = require("@nestjs/common");
let MockExplainProvider = class MockExplainProvider {
    async explain(input) {
        const legSummary = input.legs
            .map((l) => `${l.side} ${l.lots} lot(s) of ${input.symbol} ${l.strike} ${l.type} (${l.expiry}) at ₹${l.ltp}`)
            .join(', ');
        const premiumText = input.netPremium >= 0
            ? `a net credit of ₹${input.netPremium}`
            : `a net debit of ₹${Math.abs(input.netPremium)} (net premium ₹${input.netPremium})`;
        const breakevenText = input.breakevens.length
            ? `The strategy breaks even at ${input.breakevens.join(' and ')}.`
            : 'There is no breakeven price within the expiry payoff range.';
        const maxProfitText = input.maxProfit === 'Unlimited'
            ? 'Maximum profit is Unlimited if the market continues moving favourably.'
            : `Maximum profit is capped at ₹${input.maxProfit}.`;
        const worstCaseText = input.maxLoss === 'Unlimited'
            ? 'Worst case: Your potential loss is Unlimited if the underlying makes a sharp adverse move, because at least one sold leg is not capped by a bought leg.'
            : `Worst case: Maximum loss is capped at ₹${input.maxLoss}.`;
        const netDelta = input.netGreeks.delta;
        const betDirection = Math.abs(netDelta) < 5
            ? 'roughly market-neutral near the current spot price'
            : netDelta > 0
                ? 'bullish (profiting when the underlying rises)'
                : 'bearish (profiting when the underlying falls)';
        const netTheta = input.netGreeks.theta;
        const timeImpact = netTheta > 0
            ? `Time passing works in your favour: net theta is ₹${netTheta} per calendar day.`
            : netTheta < 0
                ? `Time passing works against you: net theta is ₹${netTheta} per calendar day.`
                : `Time passing currently has near-zero impact (net theta is ₹${netTheta} per calendar day).`;
        const netVega = input.netGreeks.vega;
        const volImpact = netVega > 0
            ? `Rising implied volatility helps this position (net vega is ₹${netVega} per 1 IV point), while falling volatility hurts it.`
            : netVega < 0
                ? `Falling implied volatility helps this position, while a volatility spike hurts it (net vega is ₹${netVega} per 1 IV point).`
                : `Volatility changes currently have near-zero impact (net vega is ₹${netVega} per 1 IV point).`;
        const unavailableNote = input.netGreeks.hasUnavailableLegs
            ? ' Note: One or more legs had unavailable implied volatility, so Greek figures reflect only the legs with valid IV.'
            : '';
        const explanation = [
            `What you are betting on: With ${input.symbol} at spot ${input.spot} (lot size ${input.lotSize}), this ${input.strategyName || 'strategy'} (${legSummary}) starts with ${premiumText}. Its current net delta of ${netDelta} makes it ${betDirection}. ${maxProfitText} ${breakevenText}`,
            `Worst case: ${worstCaseText}`,
            `Time & volatility: ${timeImpact} ${volImpact}${unavailableNote}`,
            `Educational note: This summary is strictly informational based on your uploaded snapshot and is not investment advice.`,
        ].join('\n\n');
        return {
            explanation,
            provider: 'mock',
            model: 'deterministic-template-v1',
        };
    }
};
exports.MockExplainProvider = MockExplainProvider;
exports.MockExplainProvider = MockExplainProvider = __decorate([
    (0, common_1.Injectable)()
], MockExplainProvider);
//# sourceMappingURL=mock-explain.provider.js.map
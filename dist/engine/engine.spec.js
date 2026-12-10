"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
describe('Options Pricing & Payoff Engine', () => {
    describe('timeToExpiryYears', () => {
        it('computes exact calendar days / 365 to 15:30 IST on expiry date', () => {
            const T = (0, index_1.timeToExpiryYears)('2026-12-08T15:30', '2026-12-10');
            expect(T).toBeCloseTo(2 / 365, 12);
        });
        it('rejects a snapshot at or after 15:30 IST on expiry', () => {
            expect(() => (0, index_1.timeToExpiryYears)('2026-12-10T15:30', '2026-12-10')).toThrow(/at or after expiry/i);
            expect(() => (0, index_1.timeToExpiryYears)('2026-12-10T16:00', '2026-12-10')).toThrow(/at or after expiry/i);
        });
    });
    describe('blackScholes & put-call parity', () => {
        it('satisfies European put-call parity C - P = S - K * exp(-rT) across strikes and rates', () => {
            const cases = [
                { spot: 24800, strike: 24400, T: 7 / 365, rate: 0.065, sigma: 0.18 },
                { spot: 24800, strike: 24800, T: 30 / 365, rate: 0.065, sigma: 0.22 },
                { spot: 24800, strike: 25300, T: 90 / 365, rate: 0.075, sigma: 0.145 },
            ];
            for (const c of cases) {
                const call = (0, index_1.blackScholes)('CE', c.spot, c.strike, c.T, c.rate, c.sigma);
                const put = (0, index_1.blackScholes)('PE', c.spot, c.strike, c.T, c.rate, c.sigma);
                const lhs = call.price - put.price;
                const rhs = c.spot - c.strike * Math.exp(-c.rate * c.T);
                expect(lhs).toBeCloseTo(rhs, 8);
            }
        });
    });
    describe('solveImpliedVolatility', () => {
        it('recovers known volatilities accurately for CE and PE contracts', () => {
            const spot = 24800;
            const T = 14 / 365;
            const rate = 0.065;
            const testCases = [
                { type: 'CE', strike: 24800, knownIvPct: 16.4 },
                { type: 'PE', strike: 24500, knownIvPct: 21.75 },
                { type: 'CE', strike: 25200, knownIvPct: 13.2 },
                { type: 'PE', strike: 25000, knownIvPct: 35.0 },
            ];
            for (const tc of testCases) {
                const fairPrice = (0, index_1.blackScholes)(tc.type, spot, tc.strike, T, rate, tc.knownIvPct / 100).price;
                const solved = (0, index_1.solveImpliedVolatility)(tc.type, fairPrice, spot, tc.strike, T, rate);
                expect(solved.status).toBe('OK');
                if (solved.status === 'OK') {
                    expect(solved.iv).toBeCloseTo(tc.knownIvPct, 4);
                }
            }
        });
        it('marks option as UNAVAILABLE instead of throwing when LTP is below intrinsic or invalid', () => {
            const belowIntrinsic = (0, index_1.solveImpliedVolatility)('CE', 900, 25000, 24000, 10 / 365, 0.065);
            expect(belowIntrinsic.status).toBe('UNAVAILABLE');
            const zeroPrice = (0, index_1.solveImpliedVolatility)('PE', 0, 25000, 24000, 10 / 365, 0.065);
            expect(zeroPrice.status).toBe('UNAVAILABLE');
            const aboveUpper = (0, index_1.solveImpliedVolatility)('CE', 26000, 25000, 24000, 10 / 365, 0.065);
            expect(aboveUpper.status).toBe('UNAVAILABLE');
        });
    });
    describe('exact expiry metrics (hand-verified)', () => {
        it('calculates exact Iron Condor max profit, max loss, and both breakevens', () => {
            const legs = [
                { side: 'BUY', type: 'PE', strike: 24400, expiry: '2026-12-10', lots: 1, ltp: 20 },
                { side: 'SELL', type: 'PE', strike: 24600, expiry: '2026-12-10', lots: 1, ltp: 55 },
                { side: 'SELL', type: 'CE', strike: 25000, expiry: '2026-12-10', lots: 1, ltp: 60 },
                { side: 'BUY', type: 'CE', strike: 25200, expiry: '2026-12-10', lots: 1, ltp: 25 },
            ];
            const metrics = (0, index_1.calculateExactExpiryMetrics)(legs, 75);
            expect(metrics.netPremium).toBe(5250);
            expect(metrics.maxProfit).toBe(5250);
            expect(metrics.maxLoss).toBe(-9750);
            expect(metrics.breakevens).toEqual([24530, 25070]);
        });
        it('shows Unlimited maxLoss for a short straddle with exact maxProfit and breakevens', () => {
            const legs = [
                { side: 'SELL', type: 'CE', strike: 24800, expiry: '2026-12-10', lots: 1, ltp: 120 },
                { side: 'SELL', type: 'PE', strike: 24800, expiry: '2026-12-10', lots: 1, ltp: 100 },
            ];
            const metrics = (0, index_1.calculateExactExpiryMetrics)(legs, 75);
            expect(metrics.netPremium).toBe(16500);
            expect(metrics.maxProfit).toBe(16500);
            expect(metrics.maxLoss).toBe('Unlimited');
            expect(metrics.breakevens).toEqual([24580, 25020]);
        });
        it('calculates exact Bull Call Spread metrics', () => {
            const legs = [
                { side: 'BUY', type: 'CE', strike: 24800, expiry: '2026-12-10', lots: 1, ltp: 180 },
                { side: 'SELL', type: 'CE', strike: 25000, expiry: '2026-12-10', lots: 1, ltp: 80 },
            ];
            const metrics = (0, index_1.calculateExactExpiryMetrics)(legs, 75);
            expect(metrics.netPremium).toBe(-7500);
            expect(metrics.maxProfit).toBe(7500);
            expect(metrics.maxLoss).toBe(-7500);
            expect(metrics.breakevens).toEqual([24900]);
        });
    });
    describe('analyzeStrategy integration', () => {
        it('computes signed scaled Greeks, today curve ~0 at current spot, and gracefully marks legs without IV', () => {
            const spot = 24800;
            const lotSize = 75;
            const snapshotTime = '2026-12-08T10:00';
            const expiry = '2026-12-10';
            const ratePercent = 6.5;
            const T = (0, index_1.timeToExpiryYears)(snapshotTime, expiry);
            const callPrice = (0, index_1.blackScholes)('CE', spot, 24800, T, ratePercent / 100, 0.16).price;
            const putPrice = (0, index_1.blackScholes)('PE', spot, 24800, T, ratePercent / 100, 0.18).price;
            const result = (0, index_1.analyzeStrategy)({
                spot,
                lotSize,
                ratePercent,
                snapshotTime,
                legs: [
                    { side: 'SELL', type: 'CE', strike: 24800, expiry, lots: 2, ltp: callPrice },
                    { side: 'SELL', type: 'PE', strike: 24800, expiry, lots: 2, ltp: putPrice },
                ],
            });
            expect(result.maxLoss).toBe('Unlimited');
            expect(result.netGreeks.hasUnavailableLegs).toBe(false);
            expect(result.netGreeks.theta).toBeGreaterThan(0);
            expect(result.netGreeks.vega).toBeLessThan(0);
            const atSpot = result.payoffCurve.find((p) => p.spot === spot);
            expect(atSpot).toBeDefined();
            expect(atSpot.todayPnl).toBeCloseTo(0, 1);
            const badLegResult = (0, index_1.analyzeStrategy)({
                spot: 25000,
                lotSize: 75,
                ratePercent: 6.5,
                snapshotTime,
                legs: [{ side: 'BUY', type: 'CE', strike: 24000, expiry, lots: 1, ltp: 900 }],
            });
            expect(badLegResult.legs[0].ivStatus).toBe('UNAVAILABLE');
            expect(badLegResult.legs[0].greeks).toBeNull();
            expect(badLegResult.netGreeks.hasUnavailableLegs).toBe(true);
        });
    });
});
//# sourceMappingURL=engine.spec.js.map
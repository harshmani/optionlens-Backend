"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roundTo = roundTo;
exports.round2 = round2;
exports.legIntrinsic = legIntrinsic;
exports.expiryPnlAtSpot = expiryPnlAtSpot;
exports.calculateExactExpiryMetrics = calculateExactExpiryMetrics;
exports.analyzeStrategy = analyzeStrategy;
const black_scholes_1 = require("./black-scholes");
const iv_solver_1 = require("./iv-solver");
const time_1 = require("./time");
const EPS = 1e-7;
function roundTo(value, decimals) {
    const factor = 10 ** decimals;
    return Math.round((value + Number.EPSILON) * factor) / factor;
}
function round2(value) {
    return roundTo(value, 2);
}
function legIntrinsic(type, spot, strike) {
    return type === 'CE' ? Math.max(spot - strike, 0) : Math.max(strike - spot, 0);
}
function expiryPnlAtSpot(legs, spotAtExpiry, lotSize) {
    return legs.reduce((total, leg) => {
        const sign = leg.side === 'BUY' ? 1 : -1;
        const intrinsic = legIntrinsic(leg.type, spotAtExpiry, leg.strike);
        return total + sign * (intrinsic - leg.ltp) * leg.lots * lotSize;
    }, 0);
}
function calculateExactExpiryMetrics(legs, lotSize) {
    if (!legs.length) {
        throw new Error('Strategy must contain at least one leg.');
    }
    const netPremium = legs.reduce((sum, leg) => {
        const cashFlowSign = leg.side === 'SELL' ? 1 : -1;
        return sum + cashFlowSign * leg.ltp * leg.lots * lotSize;
    }, 0);
    const breakpoints = Array.from(new Set([0, ...legs.map((l) => l.strike)])).sort((a, b) => a - b);
    const pnls = breakpoints.map((x) => expiryPnlAtSpot(legs, x, lotSize));
    const callSlope = legs
        .filter((l) => l.type === 'CE')
        .reduce((sum, l) => sum + (l.side === 'BUY' ? 1 : -1) * l.lots * lotSize, 0);
    const maxFinite = Math.max(...pnls);
    const minFinite = Math.min(...pnls);
    const maxProfit = callSlope > EPS ? 'Unlimited' : round2(maxFinite);
    const maxLoss = callSlope < -EPS ? 'Unlimited' : round2(minFinite);
    const rawBreakevens = [];
    for (let i = 0; i < breakpoints.length - 1; i++) {
        const a = breakpoints[i];
        const b = breakpoints[i + 1];
        const pa = pnls[i];
        const pb = pnls[i + 1];
        if (Math.abs(pa) <= EPS && Math.abs(pb) <= EPS) {
            continue;
        }
        if (Math.abs(pa) <= EPS) {
            rawBreakevens.push(a);
        }
        if (pa * pb < -EPS * EPS) {
            const root = a + ((b - a) * -pa) / (pb - pa);
            rawBreakevens.push(root);
        }
    }
    const lastStrike = breakpoints[breakpoints.length - 1];
    const lastPnl = pnls[pnls.length - 1];
    if (Math.abs(lastPnl) <= EPS && Math.abs(callSlope) > EPS) {
        rawBreakevens.push(lastStrike);
    }
    if (Math.abs(callSlope) > EPS) {
        const root = lastStrike - lastPnl / callSlope;
        if (root > lastStrike + EPS) {
            rawBreakevens.push(root);
        }
    }
    const breakevens = Array.from(new Set(rawBreakevens.map((x) => round2(x)))).sort((a, b) => a - b);
    return {
        netPremium: round2(netPremium),
        maxProfit,
        maxLoss,
        breakevens,
    };
}
function analyzeStrategy(input) {
    const { legs, spot, lotSize, ratePercent, snapshotTime, ivShiftPoints = 0, daysForward = 0, horizonFraction = 0.12, gridSteps = 80, } = input;
    if (!legs.length || legs.length > 4) {
        throw new Error('A strategy must contain between 1 and 4 legs.');
    }
    if (spot <= 0 || lotSize <= 0) {
        throw new Error('Spot and lot size must be positive.');
    }
    const rate = ratePercent / 100;
    const legTimes = [];
    const analyzedLegs = legs.map((leg) => {
        const T = (0, time_1.timeToExpiryYears)(snapshotTime, leg.expiry);
        legTimes.push(T);
        const ivRes = (0, iv_solver_1.solveImpliedVolatility)(leg.type, leg.ltp, spot, leg.strike, T, rate);
        if (ivRes.status === 'UNAVAILABLE') {
            return {
                ...leg,
                ivStatus: 'UNAVAILABLE',
                iv: null,
                ivReason: ivRes.reason,
                greeks: null,
            };
        }
        const effectiveT = Math.max(T - daysForward / 365, 0);
        const effectiveSigma = Math.max((ivRes.iv + ivShiftPoints) / 100, 1e-4);
        const sign = leg.side === 'BUY' ? 1 : -1;
        const scale = sign * leg.lots * lotSize;
        if (effectiveT <= 1e-9) {
            const itm = leg.type === 'CE' ? spot > leg.strike : spot < leg.strike;
            const unitDelta = itm ? (leg.type === 'CE' ? 1 : -1) : 0;
            return {
                ...leg,
                ivStatus: 'OK',
                iv: roundTo(ivRes.iv, 4),
                ivReason: null,
                greeks: {
                    delta: roundTo(unitDelta * scale, 4),
                    gamma: 0,
                    theta: 0,
                    vega: 0,
                },
            };
        }
        const bs = (0, black_scholes_1.blackScholes)(leg.type, spot, leg.strike, effectiveT, rate, effectiveSigma);
        return {
            ...leg,
            ivStatus: 'OK',
            iv: roundTo(ivRes.iv, 4),
            ivReason: null,
            greeks: {
                delta: roundTo(bs.delta * scale, 4),
                gamma: roundTo(bs.gamma * scale, 4),
                theta: roundTo(bs.theta * scale, 4),
                vega: roundTo(bs.vega * scale, 4),
            },
        };
    });
    let netDelta = 0;
    let netGamma = 0;
    let netTheta = 0;
    let netVega = 0;
    let unavailableCount = 0;
    for (const leg of analyzedLegs) {
        if (!leg.greeks) {
            unavailableCount += 1;
            continue;
        }
        netDelta += leg.greeks.delta;
        netGamma += leg.greeks.gamma;
        netTheta += leg.greeks.theta;
        netVega += leg.greeks.vega;
    }
    const netGreeks = {
        delta: roundTo(netDelta, 4),
        gamma: roundTo(netGamma, 4),
        theta: roundTo(netTheta, 4),
        vega: roundTo(netVega, 4),
        hasUnavailableLegs: unavailableCount > 0,
        unavailableCount,
    };
    const expiryMetrics = calculateExactExpiryMetrics(legs, lotSize);
    const minStrike = Math.min(...legs.map((l) => l.strike));
    const maxStrike = Math.max(...legs.map((l) => l.strike));
    const strikeSpan = Math.max(maxStrike - minStrike, spot * 0.04);
    const lowBound = Math.max(1, Math.min(spot * (1 - horizonFraction), minStrike - strikeSpan * 0.6));
    const highBound = Math.max(spot * (1 + horizonFraction), maxStrike + strikeSpan * 0.6);
    const spotSet = new Set();
    for (let i = 0; i <= gridSteps; i++) {
        spotSet.add(round2(lowBound + ((highBound - lowBound) * i) / gridSteps));
    }
    spotSet.add(round2(spot));
    for (const leg of legs) {
        spotSet.add(round2(leg.strike));
    }
    for (const be of expiryMetrics.breakevens) {
        if (be >= lowBound && be <= highBound) {
            spotSet.add(round2(be));
        }
    }
    const sortedSpots = Array.from(spotSet).sort((a, b) => a - b);
    let hasUnavailableTodayCurve = false;
    const payoffCurve = sortedSpots.map((s) => {
        const expPnl = round2(expiryPnlAtSpot(legs, s, lotSize));
        let todayPnl = 0;
        analyzedLegs.forEach((leg, idx) => {
            const sign = leg.side === 'BUY' ? 1 : -1;
            const scale = sign * leg.lots * lotSize;
            const T = legTimes[idx];
            const effectiveT = Math.max(T - daysForward / 365, 0);
            let theoPrice;
            if (effectiveT <= 1e-9) {
                theoPrice = legIntrinsic(leg.type, s, leg.strike);
            }
            else if (leg.ivStatus === 'OK' && leg.iv !== null) {
                const effectiveSigma = Math.max((leg.iv + ivShiftPoints) / 100, 1e-4);
                theoPrice = (0, black_scholes_1.blackScholes)(leg.type, s, leg.strike, effectiveT, rate, effectiveSigma).price;
            }
            else {
                hasUnavailableTodayCurve = true;
                theoPrice = legIntrinsic(leg.type, s, leg.strike);
            }
            todayPnl += (theoPrice - leg.ltp) * scale;
        });
        return {
            spot: s,
            expiryPnl: expPnl,
            todayPnl: round2(todayPnl),
        };
    });
    return {
        spot,
        lotSize,
        ratePercent,
        snapshotTime,
        netPremium: expiryMetrics.netPremium,
        maxProfit: expiryMetrics.maxProfit,
        maxLoss: expiryMetrics.maxLoss,
        breakevens: expiryMetrics.breakevens,
        legs: analyzedLegs,
        netGreeks,
        payoffCurve,
        hasUnavailableTodayCurve,
    };
}
//# sourceMappingURL=payoff.js.map
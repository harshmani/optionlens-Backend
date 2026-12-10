import { BlackScholesResult, OptionType } from './types';
export declare function normalCdf(x: number): number;
export declare function normalPdf(x: number): number;
export declare function blackScholes(type: OptionType, spot: number, strike: number, T: number, rate: number, sigma: number): BlackScholesResult;

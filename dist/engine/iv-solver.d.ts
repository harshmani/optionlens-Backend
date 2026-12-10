import { IvSolveResult, OptionType } from './types';
export declare function solveImpliedVolatility(type: OptionType, marketPrice: number, spot: number, strike: number, T: number, rate: number): IvSolveResult;

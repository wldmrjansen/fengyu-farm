export declare const MYSTIC_CROPS: readonly ["moondew", "cloudpeach"];
export declare const MYSTIC_PROTECT_MESSAGE = "\u795E\u79D8\u9650\u5B9A\u679C\u81EA\u5E26\u300C\u795E\u79D8\u5B88\u62A4\u300D\uFF0C\u4E0D\u53EF\u88AB\u5077\u53D6";
export interface VisitPlotInput {
    cropId?: unknown;
    rarity?: unknown;
    ripe?: unknown;
    readyAt?: unknown;
    yieldQty?: unknown;
    stolenQty?: unknown;
}
export declare function isMysticCropId(id: unknown): boolean;
export declare function isMysticProtectedPlot(plot: VisitPlotInput | null | undefined): boolean;
export declare function isPlotRipe(plot: VisitPlotInput | null | undefined, now?: number): boolean;
export declare function plotUnits(plot: VisitPlotInput): {
    total: number;
    stolen: number;
    remaining: number;
};
export interface VisitPlotView {
    index: number;
    cropId: string;
    rarity: string;
    ripe: boolean;
    yieldQty: number;
    stolenQty: number;
    unitsRemaining: number;
    canSteal: boolean;
    mysticProtected: boolean;
}
export declare function serializeVisitPlots(plots: unknown, now?: number): VisitPlotView[];

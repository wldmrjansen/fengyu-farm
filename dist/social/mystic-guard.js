"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MYSTIC_PROTECT_MESSAGE = exports.MYSTIC_CROPS = void 0;
exports.isMysticCropId = isMysticCropId;
exports.isMysticProtectedPlot = isMysticProtectedPlot;
exports.isPlotRipe = isPlotRipe;
exports.plotUnits = plotUnits;
exports.serializeVisitPlots = serializeVisitPlots;
exports.MYSTIC_CROPS = ['moondew', 'cloudpeach'];
exports.MYSTIC_PROTECT_MESSAGE = '神秘限定果自带「神秘守护」，不可被偷取';
function isMysticCropId(id) {
    return typeof id === 'string' && exports.MYSTIC_CROPS.includes(id);
}
function isMysticProtectedPlot(plot) {
    if (!plot || typeof plot !== 'object')
        return false;
    return isMysticCropId(plot.cropId) || plot.rarity === 'mystic';
}
function isPlotRipe(plot, now = Date.now()) {
    if (!plot || typeof plot !== 'object')
        return false;
    if (typeof plot.cropId !== 'string' || !plot.cropId)
        return false;
    if (plot.ripe === true)
        return true;
    return typeof plot.readyAt === 'number' && Number.isFinite(plot.readyAt) && plot.readyAt > 0 && now >= plot.readyAt;
}
function plotUnits(plot) {
    const total = typeof plot.yieldQty === 'number' && Number.isFinite(plot.yieldQty) ? Math.max(1, Math.floor(plot.yieldQty)) : 2;
    const stolen = typeof plot.stolenQty === 'number' && Number.isFinite(plot.stolenQty) ? Math.max(0, Math.floor(plot.stolenQty)) : 0;
    return { total, stolen, remaining: Math.max(0, total - stolen) };
}
function serializeVisitPlots(plots, now = Date.now()) {
    if (!Array.isArray(plots))
        return [];
    return plots.slice(0, 64).map((raw, index) => {
        const p = raw && typeof raw === 'object' ? raw : {};
        const ripe = isPlotRipe(p, now);
        const mysticProtected = isMysticProtectedPlot(p);
        const { total, stolen, remaining } = plotUnits(p);
        return {
            index,
            cropId: typeof p.cropId === 'string' ? p.cropId : '',
            rarity: typeof p.rarity === 'string' ? p.rarity : '',
            ripe,
            yieldQty: total,
            stolenQty: stolen,
            unitsRemaining: remaining,
            canSteal: ripe && !mysticProtected && remaining > 1,
            mysticProtected,
        };
    });
}
//# sourceMappingURL=mystic-guard.js.map
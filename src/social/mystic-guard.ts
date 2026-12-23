/**
 * S1 神秘限定作物「神秘守护」：星露月果 / 天空云桃（或稀有度为 mystic 的地块）成熟后不可被好友偷取。
 * 与前端 src/lib/farm-game.ts 的 isMysticProtectedPlot 规则保持一致。
 */
export const MYSTIC_CROPS = ['moondew', 'cloudpeach'] as const;
export const MYSTIC_PROTECT_MESSAGE = '神秘限定果自带「神秘守护」，不可被偷取';

export interface VisitPlotInput {
  cropId?: unknown;
  rarity?: unknown;
  ripe?: unknown;
  readyAt?: unknown;
  yieldQty?: unknown;
  stolenQty?: unknown;
}

export function isMysticCropId(id: unknown): boolean {
  return typeof id === 'string' && (MYSTIC_CROPS as readonly string[]).includes(id);
}

export function isMysticProtectedPlot(plot: VisitPlotInput | null | undefined): boolean {
  if (!plot || typeof plot !== 'object') return false;
  return isMysticCropId(plot.cropId) || plot.rarity === 'mystic';
}

/** 服务端判定是否成熟：上报时已成熟，或已到成熟时刻 readyAt（作物随时间自然成熟，无需再次上报） */
export function isPlotRipe(plot: VisitPlotInput | null | undefined, now = Date.now()): boolean {
  if (!plot || typeof plot !== 'object') return false;
  if (typeof plot.cropId !== 'string' || !plot.cropId) return false;
  if (plot.ripe === true) return true;
  return typeof plot.readyAt === 'number' && Number.isFinite(plot.readyAt) && plot.readyAt > 0 && now >= plot.readyAt;
}

export function plotUnits(plot: VisitPlotInput): { total: number; stolen: number; remaining: number } {
  const total = typeof plot.yieldQty === 'number' && Number.isFinite(plot.yieldQty) ? Math.max(1, Math.floor(plot.yieldQty)) : 2;
  const stolen = typeof plot.stolenQty === 'number' && Number.isFinite(plot.stolenQty) ? Math.max(0, Math.floor(plot.stolenQty)) : 0;
  return { total, stolen, remaining: Math.max(0, total - stolen) };
}

export interface VisitPlotView {
  index: number;
  cropId: string;
  rarity: string;
  ripe: boolean;
  yieldQty: number;
  stolenQty: number;
  unitsRemaining: number;
  /** 是否可偷：成熟、剩余份数 > 1（给主人至少留 1 份），且不是神秘守护地块 */
  canSteal: boolean;
  /** 神秘限定果自带「神秘守护」 */
  mysticProtected: boolean;
}

/** 拜访好友时的地块序列化：神秘守护地块 canSteal 恒为 false */
export function serializeVisitPlots(plots: unknown, now = Date.now()): VisitPlotView[] {
  if (!Array.isArray(plots)) return [];
  return plots.slice(0, 64).map((raw, index) => {
    const p: VisitPlotInput = raw && typeof raw === 'object' ? raw : {};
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

// OngezaLimit — Safety Buffer Logic
// Volume monitoring with 20% rolling average threshold + safe growth ramp

export type AlertZone = "GREEN" | "YELLOW" | "ORANGE" | "RED";

export interface VolumeSnapshot {
    date: string;
    volume: number;
    txCount: number;
    zone: AlertZone;
}

export interface BufferStatus {
    currentVolume: number;
    rollingAvg30: number;
    safeThreshold: number;   // V̄₃₀ × (1 + α)
    bufferRemaining: number;
    bufferPct: number;       // 0-100
    zone: AlertZone;
    zoneColor: string;
    message: string;
}

export interface GrowthProjection {
    date: string;
    safeTarget: number;
    actualVolume?: number;
}

const ALPHA = 0.20; // 20% safety margin

const ZONE_CONFIG: Record<AlertZone, { color: string; label: string }> = {
    GREEN: { color: "#22c55e", label: "Safe" },
    YELLOW: { color: "#f59e0b", label: "Warning" },
    ORANGE: { color: "#f97316", label: "Caution" },
    RED: { color: "#ef4444", label: "Critical" },
};

/**
 * Calculate 30-day rolling average volume.
 * V̄₃₀ = (1/30) × Σᵢ₌₁³⁰ Vᵢ
 */
export function calculateRollingAverage(snapshots: VolumeSnapshot[]): number {
    if (snapshots.length === 0) return 0;
    const last30 = snapshots.slice(-30);
    return last30.reduce((sum, s) => sum + s.volume, 0) / last30.length;
}

/**
 * Calculate safe daily threshold.
 * T_safe = V̄₃₀ × (1 + α)
 */
export function calculateSafeThreshold(rollingAvg: number, alpha: number = ALPHA): number {
    return rollingAvg * (1 + alpha);
}

/**
 * Determine current alert zone.
 */
export function determineZone(todayVolume: number, safeThreshold: number): AlertZone {
    if (safeThreshold <= 0) return "GREEN";
    const ratio = todayVolume / safeThreshold;
    if (ratio >= 1.0) return "RED";
    if (ratio >= 0.95) return "ORANGE";
    if (ratio >= 0.80) return "YELLOW";
    return "GREEN";
}

/**
 * Full buffer status calculation.
 */
export function calculateBufferStatus(snapshots: VolumeSnapshot[], todayVolume: number): BufferStatus {
    const rollingAvg30 = calculateRollingAverage(snapshots);
    const safeThreshold = calculateSafeThreshold(rollingAvg30);
    const bufferRemaining = Math.max(0, safeThreshold - todayVolume);
    const bufferPct = safeThreshold > 0 ? Math.round((bufferRemaining / safeThreshold) * 100) : 100;
    const zone = determineZone(todayVolume, safeThreshold);

    const messages: Record<AlertZone, string> = {
        GREEN: `$${bufferRemaining.toLocaleString(undefined, { maximumFractionDigits: 0 })} remaining before threshold. Volume is safe.`,
        YELLOW: `Approaching threshold. $${bufferRemaining.toLocaleString(undefined, { maximumFractionDigits: 0 })} remaining. Consider slowing order intake.`,
        ORANGE: `Near threshold! Only $${bufferRemaining.toLocaleString(undefined, { maximumFractionDigits: 0 })} remaining. Recommend throttling.`,
        RED: `Threshold exceeded! Today's volume is ${((todayVolume / safeThreshold) * 100).toFixed(0)}% of safe limit. Pause sales immediately.`,
    };

    return {
        currentVolume: todayVolume,
        rollingAvg30: Math.round(rollingAvg30),
        safeThreshold: Math.round(safeThreshold),
        bufferRemaining: Math.round(bufferRemaining),
        bufferPct,
        zone,
        zoneColor: ZONE_CONFIG[zone].color,
        message: messages[zone],
    };
}

/**
 * Generate safe growth projection curve.
 * V_target(day) = V_baseline × (1 + r)^(day/7)
 */
export function generateGrowthProjection(
    baseline: number,
    weeklyGrowthRate: number = 0.10,
    days: number = 30
): GrowthProjection[] {
    const proj: GrowthProjection[] = [];
    const start = new Date();
    for (let d = 0; d < days; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + d);
        const safeTarget = baseline * Math.pow(1 + weeklyGrowthRate, d / 7);
        proj.push({ date: date.toISOString().slice(0, 10), safeTarget: Math.round(safeTarget) });
    }
    return proj;
}

export function getZoneConfig(zone: AlertZone) {
    return ZONE_CONFIG[zone];
}

// Demo data
export function getDemoVolumeHistory(): VolumeSnapshot[] {
    const snapshots: VolumeSnapshot[] = [];
    const baseVolume = 1200;
    const now = new Date();

    for (let d = 30; d >= 0; d--) {
        const date = new Date(now);
        date.setDate(now.getDate() - d);

        // Simulate gradual growth with some noise
        const growth = (30 - d) * 15;
        const noise = Math.sin(d * 1.3) * 80 + Math.cos(d * 0.7) * 50;
        const volume = Math.max(200, baseVolume + growth + noise);
        const txCount = Math.round(volume / 45);

        // Calculate zone for this day
        const prevSnapshots = snapshots.slice(-30);
        const avg = prevSnapshots.length > 0 ? prevSnapshots.reduce((s, p) => s + p.volume, 0) / prevSnapshots.length : volume;
        const threshold = avg * (1 + ALPHA);
        const zone = determineZone(volume, threshold);

        snapshots.push({ date: date.toISOString().slice(0, 10), volume: Math.round(volume), txCount, zone });
    }

    return snapshots;
}

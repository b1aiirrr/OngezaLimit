"use client";

import { getDemoVolumeHistory, calculateBufferStatus, generateGrowthProjection, getZoneConfig } from "@/lib/buffer";
import { Line, Bar, darkChartOptions } from "@/components/Charts";

export default function BufferPage() {
    const volumes = getDemoVolumeHistory();
    const todayVolume = volumes[volumes.length - 1]?.volume ?? 0;
    const bufferStatus = calculateBufferStatus(volumes.slice(0, -1), todayVolume);
    const projection = generateGrowthProjection(bufferStatus.rollingAvg30, 0.10, 30);

    // Volume History Chart
    const historyData = {
        labels: volumes.map(v => v.date.slice(5)),
        datasets: [
            {
                label: "Daily Volume ($)",
                data: volumes.map(v => v.volume),
                borderColor: "#6366f1",
                backgroundColor: "rgba(99, 102, 241, 0.1)",
                fill: true,
                tension: 0.3,
                pointRadius: 2,
            },
            {
                label: "Safe Threshold",
                data: volumes.map(() => bufferStatus.safeThreshold),
                borderColor: "rgba(239, 68, 68, 0.6)",
                borderDash: [6, 4],
                pointRadius: 0,
                fill: false,
            },
        ],
    };

    const historyOptions = {
        ...darkChartOptions,
        plugins: {
            ...darkChartOptions.plugins,
            legend: { display: true, labels: { color: "#8e8ea0", boxWidth: 12, padding: 15 } },
        },
    };

    // Growth Projection Chart
    const projData = {
        labels: projection.map(p => p.date.slice(5)),
        datasets: [{
            label: "Safe Growth Target ($)",
            data: projection.map(p => p.safeTarget),
            borderColor: "#22c55e",
            backgroundColor: "rgba(34, 197, 94, 0.08)",
            fill: true,
            tension: 0.3,
            pointRadius: 1,
        }],
    };

    // Zone distribution as bar chart
    const zoneCounts = { GREEN: 0, YELLOW: 0, ORANGE: 0, RED: 0 };
    for (const v of volumes) {
        if (v.zone in zoneCounts) zoneCounts[v.zone as keyof typeof zoneCounts]++;
    }

    const zoneData = {
        labels: ["Green (Safe)", "Yellow (Warning)", "Orange (Caution)", "Red (Critical)"],
        datasets: [{
            data: [zoneCounts.GREEN, zoneCounts.YELLOW, zoneCounts.ORANGE, zoneCounts.RED],
            backgroundColor: [
                "rgba(34, 197, 94, 0.7)",
                "rgba(245, 158, 11, 0.7)",
                "rgba(249, 115, 22, 0.7)",
                "rgba(239, 68, 68, 0.7)",
            ],
            borderRadius: 6,
        }],
    };

    const zoneConfig = getZoneConfig(bufferStatus.zone);

    return (
        <div className="animate-in">
            <div className="page-header">
                <h1>Safety Buffer</h1>
                <p>Volume monitoring with 20% rolling-average threshold — stay under PayPal&#39;s radar.</p>
            </div>

            {/* Buffer Gauge */}
            <div className="stats-grid">
                <div className="card stat-card" data-accent={bufferStatus.zone === "GREEN" ? "success" : bufferStatus.zone === "YELLOW" ? "warning" : "danger"}>
                    <div className="card-title">Buffer Remaining</div>
                    <div className="gauge-container">
                        <div className="gauge-value" style={{ color: zoneConfig.color }}>{bufferStatus.bufferPct}%</div>
                        <div className="gauge-label">${bufferStatus.bufferRemaining.toLocaleString()} remaining</div>
                    </div>
                    <div className="progress-bar" style={{ height: 10 }}>
                        <div className="progress-fill" style={{ width: `${Math.min(100, 100 - bufferStatus.bufferPct)}%`, background: zoneConfig.color }} />
                    </div>
                </div>

                <div className="card stat-card" data-accent="primary">
                    <div className="card-title">Today&#39;s Volume</div>
                    <div className="card-value">${todayVolume.toLocaleString()}</div>
                    <div className="card-subtitle">vs. ${bufferStatus.safeThreshold.toLocaleString()} safe threshold</div>
                </div>

                <div className="card stat-card" data-accent="primary">
                    <div className="card-title">30-Day Average</div>
                    <div className="card-value">${bufferStatus.rollingAvg30.toLocaleString()}</div>
                    <div className="card-subtitle">Rolling daily average</div>
                </div>

                <div className="card stat-card" data-accent={bufferStatus.zone === "GREEN" ? "success" : "danger"}>
                    <div className="card-title">Current Zone</div>
                    <div className="card-value" style={{ color: zoneConfig.color, fontSize: "1.5rem" }}>{zoneConfig.label.toUpperCase()}</div>
                    <div className="card-subtitle" style={{ fontSize: "0.72rem" }}>{bufferStatus.message}</div>
                </div>
            </div>

            {/* Alert Description */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
                <div className="card-header"><span className="card-title">Alert Zone Thresholds</span></div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.5rem" }}>
                    {([["GREEN", "< 80% of T_safe", "No action needed"], ["YELLOW", "≥ 80% of T_safe", "Warning notification"], ["ORANGE", "≥ 95% of T_safe", "Urgent — throttle sales"], ["RED", "≥ 100% of T_safe", "CRITICAL — pause sales"]] as const).map(([zone, condition, action]) => {
                        const cfg = getZoneConfig(zone);
                        return (
                            <div key={zone} style={{ padding: "0.6rem", background: `${cfg.color}10`, borderLeft: `3px solid ${cfg.color}`, borderRadius: "var(--radius-sm)" }}>
                                <div style={{ fontWeight: 700, fontSize: "0.8rem", color: cfg.color }}>{zone}</div>
                                <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>{condition}</div>
                                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginTop: "0.1rem" }}>{action}</div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid-2">
                {/* Volume History */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">30-Day Volume History</span>
                    </div>
                    <div className="chart-wrapper">
                        <Line data={historyData} options={historyOptions} />
                    </div>
                </div>

                {/* Growth Projection */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Safe Growth Projection (10%/week)</span>
                    </div>
                    <div className="chart-wrapper">
                        <Line data={projData} options={darkChartOptions} />
                    </div>
                </div>
            </div>

            {/* Zone Distribution */}
            <div className="card">
                <div className="card-header"><span className="card-title">Zone Distribution (Last 30 Days)</span></div>
                <div className="chart-wrapper" style={{ height: 200 }}>
                    <Bar data={zoneData} options={{ ...darkChartOptions, plugins: { ...darkChartOptions.plugins, legend: { display: false } } }} />
                </div>
            </div>
        </div>
    );
}

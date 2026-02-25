"use client";

import { getDemoTrackingEntries, calculateSyncMetrics, getDemoConnections } from "@/lib/tracking-sync";
import { Line, darkChartOptions } from "@/components/Charts";

export default function TrackingPage() {
    const entries = getDemoTrackingEntries();
    const metrics = calculateSyncMetrics(entries);
    const connections = getDemoConnections();

    // Chart: delivery timeline
    const delivered = entries.filter(e => e.deliveredAt).sort((a, b) => new Date(a.deliveredAt!).getTime() - new Date(b.deliveredAt!).getTime());
    const chartData = {
        labels: delivered.map(e => new Date(e.deliveredAt!).toLocaleDateString("en-US", { month: "short", day: "numeric" })),
        datasets: [{
            label: "Delivered",
            data: delivered.map((_, i) => i + 1),
            borderColor: "#22c55e",
            backgroundColor: "rgba(34, 197, 94, 0.1)",
            fill: true,
            tension: 0.4,
            pointRadius: 4,
        }],
    };

    return (
        <div className="animate-in">
            <div className="page-header">
                <h1>Tracking Sync</h1>
                <p>Automatically sync tracking numbers from your stores to PayPal — the #1 trigger for limit increases.</p>
            </div>

            {/* Metrics */}
            <div className="stats-grid">
                <div className="card stat-card" data-accent="success">
                    <div className="card-title">Tracking Coverage</div>
                    <div className="card-value" style={{ color: metrics.trackingCoverage >= 95 ? "var(--success)" : "var(--warning)" }}>{metrics.trackingCoverage}%</div>
                    <div className="card-subtitle">Target: ≥ 98%</div>
                </div>
                <div className="card stat-card" data-accent="primary">
                    <div className="card-title">Delivery Rate</div>
                    <div className="card-value" style={{ color: metrics.deliveryRate >= 95 ? "var(--success)" : "var(--warning)" }}>{metrics.deliveryRate}%</div>
                    <div className="card-subtitle">Target: ≥ 95%</div>
                </div>
                <div className="card stat-card" data-accent="warning">
                    <div className="card-title">Avg Sync Latency</div>
                    <div className="card-value">{metrics.avgSyncLatency}m</div>
                    <div className="card-subtitle">Target: ≤ 30 min</div>
                </div>
                <div className="card stat-card" data-accent="danger">
                    <div className="card-title">Error Rate</div>
                    <div className="card-value" style={{ color: metrics.syncErrorRate <= 2 ? "var(--success)" : "var(--danger)" }}>{metrics.syncErrorRate}%</div>
                    <div className="card-subtitle">Target: ≤ 2%</div>
                </div>
            </div>

            <div className="grid-2">
                {/* Connected Stores */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Connected Stores</span>
                    </div>
                    {connections.map(c => (
                        <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)", marginBottom: "0.5rem" }}>
                            <div>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                    <span className={`badge ${c.platform === "SHOPIFY" ? "badge-info" : "badge-warning"}`}>{c.platform}</span>
                                    <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{c.storeDomain}</span>
                                </div>
                                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                                    {c.ordersTracked} orders · {c.trackingCoverage}% coverage · Last sync: {c.lastSyncAt ? new Date(c.lastSyncAt).toLocaleTimeString() : "Never"}
                                </div>
                            </div>
                            <span className={`badge ${c.isActive ? "badge-success" : "badge-danger"}`}>
                                {c.isActive ? "Active" : "Inactive"}
                            </span>
                        </div>
                    ))}
                </div>

                {/* Delivery Timeline Chart */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Cumulative Deliveries</span>
                    </div>
                    <div className="chart-wrapper">
                        <Line data={chartData} options={darkChartOptions} />
                    </div>
                </div>
            </div>

            {/* Sync Log Table */}
            <div className="card">
                <div className="card-header">
                    <span className="card-title">Sync Activity Log</span>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                        <span className="badge badge-neutral">{entries.length} total</span>
                        <span className="badge badge-success">{metrics.totalDelivered} delivered</span>
                        <span className="badge badge-info">{metrics.totalPending} pending</span>
                    </div>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Platform</th>
                                <th>Store Order</th>
                                <th>PayPal Order</th>
                                <th>Carrier</th>
                                <th>Tracking #</th>
                                <th>Sync Status</th>
                                <th>Delivery</th>
                                <th>Submitted</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map(e => (
                                <tr key={e.id}>
                                    <td><span className={`badge ${e.platform === "SHOPIFY" ? "badge-info" : "badge-warning"}`}>{e.platform}</span></td>
                                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{e.platformOrderId}</td>
                                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{e.paypalOrderId ?? "—"}</td>
                                    <td>{e.carrier}</td>
                                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>{e.trackingNumber.length > 18 ? e.trackingNumber.slice(0, 18) + "…" : e.trackingNumber}</td>
                                    <td>
                                        <span className={`badge ${e.syncStatus === "CONFIRMED" ? "badge-success" : e.syncStatus === "ERROR" ? "badge-danger" : e.syncStatus === "SUBMITTED" ? "badge-info" : "badge-neutral"}`}>
                                            {e.syncStatus}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${e.deliveryStatus === "DELIVERED" ? "badge-success" : e.deliveryStatus === "IN_TRANSIT" ? "badge-info" : e.deliveryStatus === "FAILED" ? "badge-danger" : "badge-neutral"}`}>
                                            {e.deliveryStatus}
                                        </span>
                                    </td>
                                    <td style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{e.submittedAt ? new Date(e.submittedAt).toLocaleDateString() : "—"}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

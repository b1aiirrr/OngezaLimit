import { getDemoVaultDocuments, DOC_LABELS } from "@/lib/vault";
import { getDemoTrackingEntries, calculateSyncMetrics, getDemoConnections } from "@/lib/tracking-sync";
import { getDemoVolumeHistory, calculateBufferStatus } from "@/lib/buffer";
import { getDemoSecurityStatus } from "@/lib/proxy-manager";
import Link from "next/link";
import { ArrowRight, FolderLock, Truck, Gauge, Shield } from "lucide-react";

export default function Dashboard() {
  const docs = getDemoVaultDocuments();
  const entries = getDemoTrackingEntries();
  const metrics = calculateSyncMetrics(entries);
  const connections = getDemoConnections();
  const volumes = getDemoVolumeHistory();
  const todayVolume = volumes[volumes.length - 1]?.volume ?? 0;
  const bufferStatus = calculateBufferStatus(volumes.slice(0, -1), todayVolume);
  const security = getDemoSecurityStatus();

  const validatedDocs = docs.filter(d => d.status === "VALIDATED").length;
  const totalDocs = docs.length;
  const vaultScore = totalDocs > 0 ? Math.round((validatedDocs / totalDocs) * 100) : 0;

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of your PayPal growth engine — all pillars at a glance.</p>
      </div>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="card stat-card" data-accent="primary">
          <div className="card-title">Document Vault</div>
          <div className="card-value">{vaultScore}%</div>
          <div className="card-subtitle">{validatedDocs}/{totalDocs} documents validated</div>
        </div>

        <div className="card stat-card" data-accent="success">
          <div className="card-title">Tracking Coverage</div>
          <div className="card-value">{metrics.trackingCoverage}%</div>
          <div className="card-subtitle">{metrics.totalSynced} orders synced to PayPal</div>
        </div>

        <div className="card stat-card" data-accent={bufferStatus.zone === "GREEN" ? "success" : bufferStatus.zone === "YELLOW" ? "warning" : "danger"}>
          <div className="card-title">Safety Buffer</div>
          <div className="card-value" style={{ color: bufferStatus.zoneColor }}>{bufferStatus.bufferPct}%</div>
          <div className="card-subtitle">${bufferStatus.bufferRemaining.toLocaleString()} remaining</div>
        </div>

        <div className="card stat-card" data-accent={security.overallRisk === "LOW" ? "success" : "danger"}>
          <div className="card-title">Security Status</div>
          <div className="card-value" style={{ color: security.overallRisk === "LOW" ? "var(--success)" : "var(--danger)" }}>
            {security.overallRisk === "LOW" ? "Secure" : "At Risk"}
          </div>
          <div className="card-subtitle">{security.encryptionAlgorithm} · {security.linkingRisks} linking risks</div>
        </div>
      </div>

      {/* Pillar Quick Actions */}
      <div className="grid-2">
        <Link href="/vault" style={{ textDecoration: "none" }}>
          <div className="card" style={{ cursor: "pointer" }}>
            <div className="card-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <FolderLock size={20} color="var(--primary)" />
                <span className="card-title" style={{ margin: 0 }}>Document Vault</span>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              Pre-stage KYC documents for instant submission. {validatedDocs} of {totalDocs} validated and ready.
            </p>
            <div className="progress-bar" style={{ marginTop: "0.75rem" }}>
              <div className="progress-fill" style={{ width: `${vaultScore}%`, background: "var(--gradient-primary)" }} />
            </div>
          </div>
        </Link>

        <Link href="/tracking" style={{ textDecoration: "none" }}>
          <div className="card" style={{ cursor: "pointer" }}>
            <div className="card-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Truck size={20} color="var(--success)" />
                <span className="card-title" style={{ margin: 0 }}>Tracking Sync</span>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              {connections.length} store(s) connected. {metrics.deliveryRate}% delivery rate across {metrics.totalSynced} synced orders.
            </p>
            <div className="progress-bar" style={{ marginTop: "0.75rem" }}>
              <div className="progress-fill" style={{ width: `${metrics.trackingCoverage}%`, background: "var(--gradient-success)" }} />
            </div>
          </div>
        </Link>

        <Link href="/buffer" style={{ textDecoration: "none" }}>
          <div className="card" style={{ cursor: "pointer" }}>
            <div className="card-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Gauge size={20} color={bufferStatus.zoneColor} />
                <span className="card-title" style={{ margin: 0 }}>Safety Buffer</span>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              {bufferStatus.message}
            </p>
            <div className="progress-bar" style={{ marginTop: "0.75rem" }}>
              <div className="progress-fill" style={{ width: `${Math.min(100, 100 - bufferStatus.bufferPct)}%`, background: bufferStatus.zone === "GREEN" ? "var(--gradient-success)" : bufferStatus.zone === "YELLOW" ? "var(--gradient-warning)" : "var(--gradient-danger)" }} />
            </div>
          </div>
        </Link>

        <Link href="/security" style={{ textDecoration: "none" }}>
          <div className="card" style={{ cursor: "pointer" }}>
            <div className="card-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <Shield size={20} color="var(--success)" />
                <span className="card-title" style={{ margin: 0 }}>Security / OpSec</span>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" />
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
              Proxy: {security.proxyActive ? "Active" : "Inactive"} · Fingerprint: {security.fingerprintUnique ? "Unique" : "Shared"} · IP: {security.ipIsolated ? "Isolated" : "Shared"}
            </p>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
              <span className={`badge ${security.proxyActive ? "badge-success" : "badge-danger"}`}>Proxy ✓</span>
              <span className={`badge ${security.fingerprintUnique ? "badge-success" : "badge-danger"}`}>Fingerprint ✓</span>
              <span className={`badge ${security.ipIsolated ? "badge-success" : "badge-danger"}`}>IP Isolated ✓</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Tracking Activity */}
      <div className="card" style={{ marginBottom: "1.5rem" }}>
        <div className="card-header">
          <span className="card-title">Recent Tracking Sync Activity</span>
          <Link href="/tracking" className="btn btn-ghost" style={{ fontSize: "0.75rem" }}>View All</Link>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Platform</th>
                <th>Order</th>
                <th>Carrier</th>
                <th>Tracking</th>
                <th>Sync</th>
                <th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {entries.slice(0, 5).map(e => (
                <tr key={e.id}>
                  <td><span className={`badge ${e.platform === "SHOPIFY" ? "badge-info" : "badge-warning"}`}>{e.platform}</span></td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>{e.platformOrderId}</td>
                  <td>{e.carrier}</td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem" }}>{e.trackingNumber.slice(0, 16)}…</td>
                  <td><span className={`badge ${e.syncStatus === "CONFIRMED" ? "badge-success" : e.syncStatus === "ERROR" ? "badge-danger" : e.syncStatus === "SUBMITTED" ? "badge-info" : "badge-neutral"}`}>{e.syncStatus}</span></td>
                  <td><span className={`badge ${e.deliveryStatus === "DELIVERED" ? "badge-success" : e.deliveryStatus === "IN_TRANSIT" ? "badge-info" : e.deliveryStatus === "FAILED" ? "badge-danger" : "badge-neutral"}`}>{e.deliveryStatus}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Vault Quick Status */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">KYC Document Status</span>
          <Link href="/vault" className="btn btn-ghost" style={{ fontSize: "0.75rem" }}>Manage Vault</Link>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.75rem" }}>
          {docs.map(d => (
            <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.6rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
              <div className={`check-icon ${d.status === "VALIDATED" ? "pass" : "fail"}`}>
                {d.status === "VALIDATED" ? "✓" : "✕"}
              </div>
              <div>
                <div style={{ fontSize: "0.8rem", fontWeight: 600 }}>{DOC_LABELS[d.type]}</div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{d.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

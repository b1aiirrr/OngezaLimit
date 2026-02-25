import { getConnectionStatus } from "@/lib/paypal-client";
import { getEncryptionStatus } from "@/lib/encryption";
import { getDemoConnections } from "@/lib/tracking-sync";

export default function SettingsPage() {
    const paypalStatus = getConnectionStatus("SANDBOX");
    const encryption = getEncryptionStatus();
    const connections = getDemoConnections();

    return (
        <div className="animate-in">
            <div className="page-header">
                <h1>Settings</h1>
                <p>Configure your API connections, proxy settings, and subscription plan.</p>
            </div>

            <div className="grid-2">
                {/* PayPal API */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">PayPal API Configuration</span>
                        <span className={`badge ${paypalStatus.connected ? "badge-success" : "badge-danger"}`}>
                            {paypalStatus.connected ? "Connected" : "Disconnected"}
                        </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                        <div style={{ padding: "0.6rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Environment</div>
                            <div style={{ fontWeight: 600 }}>{paypalStatus.environment}</div>
                        </div>
                        <div style={{ padding: "0.6rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Client ID</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>•••••••••••••6YXQ</div>
                        </div>
                        <div style={{ padding: "0.6rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Secret</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}>•••••••••••••R4MT</div>
                        </div>
                        <div style={{ padding: "0.6rem 0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Tracking Endpoint</div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>POST /v2/checkout/orders/&#123;id&#125;/track</div>
                        </div>
                    </div>
                </div>

                {/* Store Connections */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Store Connections</span>
                    </div>
                    {connections.map(c => (
                        <div key={c.id} style={{ padding: "0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)", marginBottom: "0.5rem" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                    <span className={`badge ${c.platform === "SHOPIFY" ? "badge-info" : "badge-warning"}`}>{c.platform}</span>
                                    <span style={{ fontWeight: 600, fontSize: "0.85rem", marginLeft: "0.5rem" }}>{c.storeDomain}</span>
                                </div>
                                <span className={`badge ${c.isActive ? "badge-success" : "badge-danger"}`}>
                                    {c.isActive ? "Active" : "Inactive"}
                                </span>
                            </div>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
                                {c.ordersTracked} orders tracked · Last sync: {c.lastSyncAt ? new Date(c.lastSyncAt).toLocaleString() : "Never"}
                            </div>
                        </div>
                    ))}
                    <button className="btn btn-ghost" style={{ width: "100%", marginTop: "0.5rem" }}>
                        + Connect New Store
                    </button>
                </div>
            </div>

            <div className="grid-2" style={{ marginTop: "1.5rem" }}>
                {/* Encryption Settings */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Encryption Configuration</span>
                        <span className={`badge ${encryption.status === "ACTIVE" ? "badge-success" : "badge-danger"}`}>{encryption.status}</span>
                    </div>
                    <ul className="check-list">
                        <li className="check-item">
                            <div className="check-icon pass">✓</div>
                            <div>
                                <div style={{ fontWeight: 600 }}>Algorithm: {encryption.algorithm}</div>
                                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Authenticated encryption with associated data</div>
                            </div>
                        </li>
                        <li className="check-item">
                            <div className="check-icon pass">✓</div>
                            <div>
                                <div style={{ fontWeight: 600 }}>Key Derivation: {encryption.keyDerivation}</div>
                                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{encryption.iterations.toLocaleString()} iterations, {encryption.keyLength}-bit key</div>
                            </div>
                        </li>
                        <li className="check-item">
                            <div className="check-icon pass">✓</div>
                            <div>
                                <div style={{ fontWeight: 600 }}>Document Vault Encryption</div>
                                <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>All documents encrypted at rest with per-user keys</div>
                            </div>
                        </li>
                    </ul>
                </div>

                {/* Subscription */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Subscription Plan</span>
                        <span className="badge badge-info">STARTER</span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                        {([
                            ["Starter", "$49/mo", "Vault + Buffer alerts, 1 store", true],
                            ["Growth", "$149/mo", "+ Tracking Sync, 3 stores, basic OpSec", false],
                            ["Enterprise", "$399/mo", "+ Dedicated proxy, unlimited stores", false],
                        ] as const).map(([name, price, desc, current]) => (
                            <div key={name} style={{ padding: "0.75rem", background: current ? "var(--primary-bg)" : "var(--bg-elevated)", border: current ? "1px solid var(--primary)" : "1px solid transparent", borderRadius: "var(--radius)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{name}</div>
                                        <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>{desc}</div>
                                    </div>
                                    <div style={{ fontWeight: 800, fontSize: "1.1rem", color: current ? "var(--primary-hover)" : "var(--text)" }}>{price}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

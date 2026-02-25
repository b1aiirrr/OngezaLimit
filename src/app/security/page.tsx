import { getDemoSecurityStatus, getDemoProxyProfiles, getDemoIpChecks, generateFingerprintProfile } from "@/lib/proxy-manager";
import { getEncryptionStatus } from "@/lib/encryption";

export default function SecurityPage() {
    const security = getDemoSecurityStatus();
    const proxies = getDemoProxyProfiles();
    const ipChecks = getDemoIpChecks();
    const encryption = getEncryptionStatus();
    const fp1 = generateFingerprintProfile("US");
    const fp2 = generateFingerprintProfile("KE");

    return (
        <div className="animate-in">
            <div className="page-header">
                <h1>Security / OpSec</h1>
                <p>Operational security: proxy isolation, browser fingerprinting, and anti-linking protection.</p>
            </div>

            {/* Overall Status */}
            <div className="stats-grid">
                <div className="card stat-card" data-accent={security.overallRisk === "LOW" ? "success" : "danger"}>
                    <div className="card-title">Overall Risk</div>
                    <div className="card-value" style={{ color: security.overallRisk === "LOW" ? "var(--success)" : "var(--danger)" }}>{security.overallRisk}</div>
                    <div className="card-subtitle">{security.linkingRisks} linking risk(s) detected</div>
                </div>
                <div className="card stat-card" data-accent="primary">
                    <div className="card-title">Encryption</div>
                    <div className="card-value" style={{ fontSize: "1.2rem" }}>{encryption.algorithm}</div>
                    <div className="card-subtitle">{encryption.keyDerivation} · {encryption.iterations.toLocaleString()} iterations</div>
                </div>
                <div className="card stat-card" data-accent={security.proxyActive ? "success" : "danger"}>
                    <div className="card-title">Proxy Status</div>
                    <div className="card-value" style={{ color: security.proxyActive ? "var(--success)" : "var(--danger)" }}>
                        {security.proxyActive ? "Active" : "Inactive"}
                    </div>
                    <div className="card-subtitle">Residential proxy routing</div>
                </div>
                <div className="card stat-card" data-accent={security.fingerprintUnique ? "success" : "danger"}>
                    <div className="card-title">Fingerprint</div>
                    <div className="card-value" style={{ color: security.fingerprintUnique ? "var(--success)" : "var(--danger)" }}>
                        {security.fingerprintUnique ? "Unique" : "Shared"}
                    </div>
                    <div className="card-subtitle">Per-user browser profile</div>
                </div>
            </div>

            <div className="grid-2">
                {/* Proxy Profiles */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">Active Proxy Profiles</span>
                    </div>
                    {proxies.map(p => (
                        <div key={p.id} style={{ padding: "0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)", marginBottom: "0.5rem" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                <div>
                                    <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{p.geoCity}, {p.geoCountry}</div>
                                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>{p.proxyHost}:{p.proxyPort}</div>
                                </div>
                                <span className={`badge ${p.isActive ? "badge-success" : "badge-danger"}`}>{p.proxyType}</span>
                            </div>
                            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
                                <span className="badge badge-neutral">Session: {p.stickySession}</span>
                                <span className="badge badge-neutral">Rotated: {new Date(p.lastRotatedAt).toLocaleTimeString()}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* IP Consistency Checks */}
                <div className="card">
                    <div className="card-header">
                        <span className="card-title">IP Consistency Checks</span>
                    </div>
                    <ul className="check-list">
                        {ipChecks.map((check, i) => (
                            <li key={i} className="check-item">
                                <div className={`check-icon ${check.risk === "LOW" ? "pass" : "fail"}`}>
                                    {check.risk === "LOW" ? "✓" : "!"}
                                </div>
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: "0.82rem" }}>
                                        {check.consistent ? "Consistent" : "Mismatch"} — Risk: <span style={{ color: check.risk === "LOW" ? "var(--success)" : check.risk === "MEDIUM" ? "var(--warning)" : "var(--danger)" }}>{check.risk}</span>
                                    </div>
                                    <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                                        Home: <code>{check.homeIp}</code> → Current: <code>{check.currentIp}</code>
                                    </div>
                                    <div style={{ fontSize: "0.7rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>{check.message}</div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Fingerprint Profiles */}
            <div className="card" style={{ marginTop: "1.5rem" }}>
                <div className="card-header">
                    <span className="card-title">Browser Fingerprint Profiles</span>
                </div>
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Signal</th>
                                <th>User A (US)</th>
                                <th>User B (KE)</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td>User-Agent</td><td style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>{fp1.userAgent.slice(0, 50)}…</td><td style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem" }}>{fp2.userAgent.slice(0, 50)}…</td></tr>
                            <tr><td>Accept-Language</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp1.acceptLanguage}</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp2.acceptLanguage}</td></tr>
                            <tr><td>Timezone</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp1.timezone}</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp2.timezone}</td></tr>
                            <tr><td>Screen Resolution</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp1.screenResolution}</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp2.screenResolution}</td></tr>
                            <tr><td>Platform</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp1.platform}</td><td style={{ fontFamily: "var(--font-mono)" }}>{fp2.platform}</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Anti-Linking Checks */}
            <div className="card" style={{ marginTop: "1.5rem" }}>
                <div className="card-header">
                    <span className="card-title">Anti-Linking Protocol</span>
                </div>
                <ul className="check-list">
                    {[
                        { label: "Proxy IP is NOT shared with any other user", passed: true },
                        { label: "User-Agent is unique across all active sessions", passed: true },
                        { label: "No two users share the same IP subnet", passed: true },
                        { label: "Request cadence randomized (2-8s between calls)", passed: true },
                        { label: "TLS fingerprint (JA3) randomized per session", passed: true },
                    ].map((check, i) => (
                        <li key={i} className="check-item">
                            <div className={`check-icon ${check.passed ? "pass" : "fail"}`}>{check.passed ? "✓" : "✕"}</div>
                            <div style={{ fontWeight: 500, fontSize: "0.82rem" }}>{check.label}</div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

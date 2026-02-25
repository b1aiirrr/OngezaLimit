import { getDemoVaultDocuments, DOC_LABELS, DOC_REQUIREMENTS } from "@/lib/vault";
import type { VaultDocument } from "@/lib/vault";

function VaultCard({ doc }: { doc: VaultDocument }) {
    const isValid = doc.status === "VALIDATED";
    return (
        <div className="card animate-in">
            <div className="card-header">
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <div className={`check-icon ${isValid ? "pass" : "fail"}`} style={{ width: 28, height: 28, fontSize: "0.85rem" }}>
                        {isValid ? "✓" : "✕"}
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{DOC_LABELS[doc.type]}</div>
                        <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{doc.filename}</div>
                    </div>
                </div>
                <span className={`badge ${isValid ? "badge-success" : doc.status === "PENDING" ? "badge-warning" : "badge-danger"}`}>{doc.status}</span>
            </div>

            {/* Validation Score */}
            <div style={{ marginBottom: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "0.3rem" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Validation Score</span>
                    <span style={{ fontWeight: 700, color: doc.validationScore >= 80 ? "var(--success)" : doc.validationScore >= 50 ? "var(--warning)" : "var(--danger)" }}>{doc.validationScore}%</span>
                </div>
                <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${doc.validationScore}%`, background: doc.validationScore >= 80 ? "var(--gradient-success)" : doc.validationScore >= 50 ? "var(--gradient-warning)" : "var(--gradient-danger)" }} />
                </div>
            </div>

            {/* Checks */}
            <ul className="check-list">
                {doc.checks.map((check, i) => (
                    <li key={i} className="check-item">
                        <div className={`check-icon ${check.passed ? "pass" : "fail"}`}>
                            {check.passed ? "✓" : "✕"}
                        </div>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: "0.8rem" }}>{check.label}</div>
                            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{check.detail}</div>
                        </div>
                    </li>
                ))}
            </ul>

            {/* Issues & Suggestions */}
            {doc.issues.length > 0 && (
                <div style={{ marginTop: "0.75rem", padding: "0.6rem", background: "var(--danger-bg)", borderRadius: "var(--radius)", fontSize: "0.75rem", color: "var(--danger)" }}>
                    <strong>Issues:</strong> {doc.issues.join("; ")}
                </div>
            )}
            {doc.suggestions.length > 0 && (
                <div style={{ marginTop: "0.4rem", padding: "0.6rem", background: "var(--warning-bg)", borderRadius: "var(--radius)", fontSize: "0.75rem", color: "var(--warning)" }}>
                    <strong>Suggestions:</strong> {doc.suggestions.join("; ")}
                </div>
            )}

            <div style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem" }}>
                <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{doc.fileSizeMB} MB · {doc.mimeType}</span>
                {doc.daysUntilExpiry !== undefined && (
                    <span className={`badge ${doc.daysUntilExpiry > 30 ? "badge-success" : doc.daysUntilExpiry > 0 ? "badge-warning" : "badge-danger"}`}>
                        {doc.daysUntilExpiry > 0 ? `${doc.daysUntilExpiry}d until expiry` : "Expired"}
                    </span>
                )}
            </div>
        </div>
    );
}

export default function VaultPage() {
    const docs = getDemoVaultDocuments();
    const validated = docs.filter(d => d.status === "VALIDATED").length;
    const readiness = docs.length > 0 ? Math.round((validated / docs.length) * 100) : 0;

    return (
        <div className="animate-in">
            <div className="page-header">
                <h1>Document Vault</h1>
                <p>Pre-stage and validate your KYC documents for instant submission when PayPal requests verification.</p>
            </div>

            {/* Readiness Summary */}
            <div className="stats-grid">
                <div className="card stat-card" data-accent="primary">
                    <div className="card-title">KYC Readiness</div>
                    <div className="card-value">{readiness}%</div>
                    <div className="card-subtitle">{validated} of {docs.length} documents ready</div>
                </div>
                <div className="card stat-card" data-accent="success">
                    <div className="card-title">Validated</div>
                    <div className="card-value" style={{ color: "var(--success)" }}>{validated}</div>
                    <div className="card-subtitle">Documents passed all checks</div>
                </div>
                <div className="card stat-card" data-accent="danger">
                    <div className="card-title">Action Required</div>
                    <div className="card-value" style={{ color: "var(--danger)" }}>{docs.length - validated}</div>
                    <div className="card-subtitle">Documents need attention</div>
                </div>
            </div>

            {/* Requirements Reference */}
            <div className="card" style={{ marginBottom: "1.5rem" }}>
                <div className="card-header">
                    <span className="card-title">PayPal Document Requirements</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "0.75rem" }}>
                    {(Object.entries(DOC_REQUIREMENTS) as [string, string[]][]).map(([type, reqs]) => (
                        <div key={type} style={{ padding: "0.75rem", background: "var(--bg-elevated)", borderRadius: "var(--radius)" }}>
                            <div style={{ fontWeight: 700, fontSize: "0.85rem", marginBottom: "0.4rem", color: "var(--primary-hover)" }}>{DOC_LABELS[type as keyof typeof DOC_LABELS]}</div>
                            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                {reqs.map((r, i) => (
                                    <li key={i} style={{ fontSize: "0.72rem", color: "var(--text-secondary)", paddingLeft: "0.8rem", position: "relative" }}>
                                        <span style={{ position: "absolute", left: 0 }}>•</span>{r}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            {/* Document Cards */}
            <div className="grid-2">
                {docs.map(doc => (
                    <VaultCard key={doc.id} doc={doc} />
                ))}
            </div>
        </div>
    );
}

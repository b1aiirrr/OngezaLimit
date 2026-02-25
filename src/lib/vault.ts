// OngezaLimit — Document Vault Module
// Encrypted KYC document storage with pre-validation

export type DocumentType = "GOV_ID" | "UTILITY_BILL" | "BANK_STATEMENT" | "BIZ_LICENSE";

export interface VaultDocument {
    id: string;
    type: DocumentType;
    filename: string;
    fileSizeMB: number;
    mimeType: string;
    issueDate?: string;
    expiryDate?: string;
    status: "PENDING" | "VALIDATED" | "FAILED" | "SUBMITTED";
    validationScore: number;
    issues: string[];
    suggestions: string[];
    checks: ValidationCheck[];
    createdAt: string;
    daysUntilExpiry?: number;
}

export interface ValidationCheck {
    label: string;
    passed: boolean;
    detail: string;
}

const ACCEPTED_EXTENSIONS: Record<DocumentType, string[]> = {
    GOV_ID: ["pdf", "jpg", "jpeg", "png"],
    UTILITY_BILL: ["pdf", "jpg", "jpeg"],
    BANK_STATEMENT: ["pdf"],
    BIZ_LICENSE: ["pdf", "png"],
};

const MAX_FILE_SIZE_MB = 10;
const MAX_AGE_DAYS = 90;

export const DOC_LABELS: Record<DocumentType, string> = {
    GOV_ID: "Government-Issued ID",
    UTILITY_BILL: "Utility Bill",
    BANK_STATEMENT: "Bank Statement",
    BIZ_LICENSE: "Business License",
};

export const DOC_REQUIREMENTS: Record<DocumentType, string[]> = {
    GOV_ID: [
        "Passport, driver's license, or national ID",
        "All four corners visible, text legible",
        "Must not be expired",
        "Name must match PayPal account exactly",
    ],
    UTILITY_BILL: [
        "Shows full name and residential address",
        "Dated within the last 90 days",
        "From a recognized utility provider",
        "PO Box addresses are NOT accepted",
    ],
    BANK_STATEMENT: [
        "Official bank statement (not a screenshot)",
        "Shows full name and address",
        "Dated within the last 90 days",
        "Account number may be partially redacted",
    ],
    BIZ_LICENSE: [
        "Valid, current business registration or license",
        "Business name matches PayPal account",
        "Includes registration/license number",
        "Must not be expired",
    ],
};

export function validateDocument(
    type: DocumentType,
    filename: string,
    fileSizeMB: number,
    mimeType: string,
    issueDate?: string,
    expiryDate?: string
): { score: number; issues: string[]; suggestions: string[]; checks: ValidationCheck[] } {
    const checks: ValidationCheck[] = [];
    const issues: string[] = [];
    const suggestions: string[] = [];

    // File format
    const ext = filename.split(".").pop()?.toLowerCase() ?? "";
    const accepted = ACCEPTED_EXTENSIONS[type];
    const formatOk = accepted.includes(ext);
    checks.push({ label: "File Format", passed: formatOk, detail: formatOk ? `${ext.toUpperCase()} accepted` : `".${ext}" not accepted for ${DOC_LABELS[type]}. Use ${accepted.join(", ").toUpperCase()}` });
    if (!formatOk) issues.push(`File format ".${ext}" not accepted`);

    // File size
    const sizeOk = fileSizeMB > 0 && fileSizeMB <= MAX_FILE_SIZE_MB;
    checks.push({ label: "File Size", passed: sizeOk, detail: sizeOk ? `${fileSizeMB.toFixed(1)} MB within ${MAX_FILE_SIZE_MB} MB limit` : `${fileSizeMB.toFixed(1)} MB exceeds limit` });
    if (!sizeOk) { issues.push("File size out of range"); suggestions.push("Compress the file or re-scan at lower resolution"); }

    // Recency
    if (issueDate) {
        const age = Math.floor((Date.now() - new Date(issueDate).getTime()) / 86400000);
        const fresh = age <= MAX_AGE_DAYS;
        checks.push({ label: "Document Recency", passed: fresh, detail: fresh ? `Issued ${age} day(s) ago — within ${MAX_AGE_DAYS}-day window` : `Issued ${age} days ago — exceeds ${MAX_AGE_DAYS}-day limit` });
        if (!fresh) issues.push("Document too old — obtain a recent copy");
    } else {
        checks.push({ label: "Document Recency", passed: false, detail: "Issue date not provided" });
        suggestions.push("Provide the issue date for recency verification");
    }

    // Expiry
    if (expiryDate) {
        const daysLeft = Math.floor((new Date(expiryDate).getTime() - Date.now()) / 86400000);
        const valid = daysLeft > 0;
        checks.push({ label: "Expiry Check", passed: valid, detail: valid ? `Expires in ${daysLeft} days` : "Document has expired" });
        if (!valid) issues.push("Document has expired");
        if (valid && daysLeft < 30) suggestions.push(`Expiring in ${daysLeft} days — consider renewing soon`);
    }

    // Filename sanity
    const nameOk = /^[\w\-. ]+\.\w+$/.test(filename);
    checks.push({ label: "Filename", passed: nameOk, detail: nameOk ? "Standard characters" : "Special characters detected" });
    if (!nameOk) suggestions.push("Rename using only letters, numbers, hyphens, underscores");

    const passed = checks.filter(c => c.passed).length;
    const score = Math.round((passed / checks.length) * 100);

    return { score, issues, suggestions, checks };
}

// Demo data
export function getDemoVaultDocuments(): VaultDocument[] {
    const now = Date.now();
    return [
        (() => {
            const v = validateDocument("GOV_ID", "passport_scan.pdf", 2.3, "application/pdf", new Date(now - 30 * 86400000).toISOString(), new Date(now + 365 * 86400000).toISOString());
            return { id: "v-1", type: "GOV_ID" as DocumentType, filename: "passport_scan.pdf", fileSizeMB: 2.3, mimeType: "application/pdf", issueDate: new Date(now - 30 * 86400000).toISOString(), expiryDate: new Date(now + 365 * 86400000).toISOString(), status: "VALIDATED" as const, validationScore: v.score, issues: v.issues, suggestions: v.suggestions, checks: v.checks, createdAt: new Date(now - 15 * 86400000).toISOString(), daysUntilExpiry: 365 };
        })(),
        (() => {
            const v = validateDocument("UTILITY_BILL", "electric_bill_jan.pdf", 1.1, "application/pdf", new Date(now - 12 * 86400000).toISOString());
            return { id: "v-2", type: "UTILITY_BILL" as DocumentType, filename: "electric_bill_jan.pdf", fileSizeMB: 1.1, mimeType: "application/pdf", issueDate: new Date(now - 12 * 86400000).toISOString(), status: "VALIDATED" as const, validationScore: v.score, issues: v.issues, suggestions: v.suggestions, checks: v.checks, createdAt: new Date(now - 10 * 86400000).toISOString() };
        })(),
        (() => {
            const v = validateDocument("BANK_STATEMENT", "bank_statement.jpg", 4.7, "image/jpeg");
            return { id: "v-3", type: "BANK_STATEMENT" as DocumentType, filename: "bank_statement.jpg", fileSizeMB: 4.7, mimeType: "image/jpeg", status: "FAILED" as const, validationScore: v.score, issues: v.issues, suggestions: v.suggestions, checks: v.checks, createdAt: new Date(now - 5 * 86400000).toISOString() };
        })(),
        (() => {
            const v = validateDocument("BIZ_LICENSE", "business_license.pdf", 1.8, "application/pdf", new Date(now - 200 * 86400000).toISOString(), new Date(now - 10 * 86400000).toISOString());
            return { id: "v-4", type: "BIZ_LICENSE" as DocumentType, filename: "business_license.pdf", fileSizeMB: 1.8, mimeType: "application/pdf", issueDate: new Date(now - 200 * 86400000).toISOString(), expiryDate: new Date(now - 10 * 86400000).toISOString(), status: "FAILED" as const, validationScore: v.score, issues: v.issues, suggestions: v.suggestions, checks: v.checks, createdAt: new Date(now - 3 * 86400000).toISOString(), daysUntilExpiry: -10 };
        })(),
    ];
}

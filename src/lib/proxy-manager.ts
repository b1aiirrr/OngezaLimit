// OngezaLimit — Proxy Manager & OpSec Module
// Per-user IP isolation and browser fingerprint management

export interface ProxyProfile {
    id: string;
    userId: string;
    proxyHost: string;
    proxyPort: number;
    proxyType: "RESIDENTIAL" | "ISP";
    geoCity?: string;
    geoCountry: string;
    stickySession?: string;
    isActive: boolean;
    lastRotatedAt: string;
}

export interface FingerprintProfile {
    userAgent: string;
    acceptLanguage: string;
    timezone: string;
    screenResolution: string;
    platform: string;
}

export interface IpConsistencyResult {
    consistent: boolean;
    currentIp: string;
    homeIp: string;
    risk: "LOW" | "MEDIUM" | "HIGH";
    message: string;
}

export interface LinkingRisk {
    accountA: string;
    accountB: string;
    sharedIps: string[];
    risk: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    message: string;
}

export interface SecurityStatus {
    proxyActive: boolean;
    fingerprintUnique: boolean;
    ipIsolated: boolean;
    linkingRisks: number;
    overallRisk: "LOW" | "MEDIUM" | "HIGH";
    encryptionAlgorithm: string;
    keyLength: number;
}

/**
 * Check IP consistency between home and current IP.
 */
export function checkIpConsistency(homeIp: string, currentIp: string): IpConsistencyResult {
    if (homeIp === currentIp) {
        return { consistent: true, currentIp, homeIp, risk: "LOW", message: "IP matches account's home address" };
    }
    const homeParts = homeIp.split(".");
    const currParts = currentIp.split(".");
    const sameSubnet = homeParts.length === 4 && currParts.length === 4 && homeParts[0] === currParts[0] && homeParts[1] === currParts[1] && homeParts[2] === currParts[2];
    if (sameSubnet) {
        return { consistent: false, currentIp, homeIp, risk: "MEDIUM", message: "Same subnet, different host — possible ISP reassignment" };
    }
    return { consistent: false, currentIp, homeIp, risk: "HIGH", message: "IP differs significantly — potential flag risk" };
}

/**
 * Detect account linking risks from shared IPs.
 */
export function detectLinkingRisks(proxies: ProxyProfile[]): LinkingRisk[] {
    const ipMap = new Map<string, string[]>();
    for (const p of proxies) {
        const ip = `${p.proxyHost}:${p.proxyPort}`;
        if (!ipMap.has(ip)) ipMap.set(ip, []);
        ipMap.get(ip)!.push(p.userId);
    }
    const risks: LinkingRisk[] = [];
    for (const [ip, users] of ipMap) {
        if (users.length < 2) continue;
        for (let i = 0; i < users.length; i++) {
            for (let j = i + 1; j < users.length; j++) {
                risks.push({
                    accountA: users[i], accountB: users[j],
                    sharedIps: [ip],
                    risk: "CRITICAL",
                    message: `Shared proxy IP detected — accounts may be linked by PayPal`,
                });
            }
        }
    }
    return risks;
}

/**
 * Generate a unique fingerprint profile for a user session.
 */
export function generateFingerprintProfile(geoCountry: string): FingerprintProfile {
    const profiles: Record<string, FingerprintProfile> = {
        US: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0", acceptLanguage: "en-US,en;q=0.9", timezone: "America/New_York", screenResolution: "1920x1080", platform: "Win32" },
        KE: { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/119.0.0.0", acceptLanguage: "en-KE,en;q=0.9,sw;q=0.8", timezone: "Africa/Nairobi", screenResolution: "1366x768", platform: "Win32" },
        GB: { userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0", acceptLanguage: "en-GB,en;q=0.9", timezone: "Europe/London", screenResolution: "2560x1440", platform: "MacIntel" },
    };
    return profiles[geoCountry] ?? profiles["US"];
}

// Demo data
export function getDemoSecurityStatus(): SecurityStatus {
    return {
        proxyActive: true,
        fingerprintUnique: true,
        ipIsolated: true,
        linkingRisks: 0,
        overallRisk: "LOW",
        encryptionAlgorithm: "AES-256-GCM",
        keyLength: 256,
    };
}

export function getDemoProxyProfiles(): ProxyProfile[] {
    return [
        { id: "px-1", userId: "user-1", proxyHost: "res-us-east.proxy.io", proxyPort: 9001, proxyType: "RESIDENTIAL", geoCity: "New York", geoCountry: "US", stickySession: "sess_a1b2c3", isActive: true, lastRotatedAt: new Date().toISOString() },
        { id: "px-2", userId: "user-2", proxyHost: "res-ke-nrb.proxy.io", proxyPort: 9002, proxyType: "RESIDENTIAL", geoCity: "Nairobi", geoCountry: "KE", stickySession: "sess_d4e5f6", isActive: true, lastRotatedAt: new Date(Date.now() - 3600000).toISOString() },
    ];
}

export function getDemoIpChecks(): IpConsistencyResult[] {
    return [
        checkIpConsistency("203.45.67.89", "203.45.67.89"),
        checkIpConsistency("154.12.34.56", "154.12.34.78"),
    ];
}

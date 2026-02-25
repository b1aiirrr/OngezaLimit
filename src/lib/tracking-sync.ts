// OngezaLimit — Tracking Sync Engine
// Pulls tracking from Shopify/WooCommerce, pushes to PayPal Orders v2 API

export type Platform = "SHOPIFY" | "WOOCOMMERCE";
export type SyncStatus = "QUEUED" | "SUBMITTED" | "CONFIRMED" | "ERROR";
export type DeliveryStatus = "PENDING" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

export interface TrackingSyncEntry {
    id: string;
    platform: Platform;
    platformOrderId: string;
    paypalOrderId?: string;
    carrier: string;
    trackingNumber: string;
    trackingUrl?: string;
    deliveryStatus: DeliveryStatus;
    syncStatus: SyncStatus;
    syncError?: string;
    submittedAt?: string;
    deliveredAt?: string;
    createdAt: string;
}

export interface PlatformConnection {
    id: string;
    platform: Platform;
    storeDomain: string;
    isActive: boolean;
    lastSyncAt?: string;
    ordersTracked: number;
    trackingCoverage: number; // 0-100%
}

export interface SyncMetrics {
    trackingCoverage: number;  // % of orders with tracking
    deliveryRate: number;      // % delivered of tracked
    avgSyncLatency: number;    // minutes
    syncErrorRate: number;     // %
    totalSynced: number;
    totalDelivered: number;
    totalPending: number;
}

// Shopify → PayPal carrier mapping
export const CARRIER_MAP: Record<string, string> = {
    "USPS": "USPS",
    "UPS": "UPS",
    "FedEx": "FEDEX",
    "DHL Express": "DHL",
    "DHL eCommerce": "DHL",
    "Canada Post": "CANADA_POST",
    "Royal Mail": "ROYAL_MAIL",
    "Australia Post": "AUSTRALIA_POST",
    "TNT": "TNT",
    "Aramex": "ARAMEX",
    "DPD": "DPD",
    "GLS": "GLS",
};

export function mapCarrier(platformCarrier: string): string {
    return CARRIER_MAP[platformCarrier] ?? platformCarrier.toUpperCase().replace(/\s+/g, "_");
}

export function calculateSyncMetrics(entries: TrackingSyncEntry[]): SyncMetrics {
    const total = entries.length;
    if (total === 0) return { trackingCoverage: 0, deliveryRate: 0, avgSyncLatency: 0, syncErrorRate: 0, totalSynced: 0, totalDelivered: 0, totalPending: 0 };

    const submitted = entries.filter(e => e.syncStatus === "CONFIRMED" || e.syncStatus === "SUBMITTED");
    const delivered = entries.filter(e => e.deliveryStatus === "DELIVERED");
    const errors = entries.filter(e => e.syncStatus === "ERROR");
    const pending = entries.filter(e => e.syncStatus === "QUEUED");

    // Average sync latency (simulated)
    const latencies = submitted.filter(e => e.submittedAt && e.createdAt).map(e => {
        return (new Date(e.submittedAt!).getTime() - new Date(e.createdAt).getTime()) / 60000;
    });
    const avgLatency = latencies.length > 0 ? latencies.reduce((a, b) => a + b, 0) / latencies.length : 0;

    return {
        trackingCoverage: Math.round((submitted.length / total) * 100),
        deliveryRate: submitted.length > 0 ? Math.round((delivered.length / submitted.length) * 100) : 0,
        avgSyncLatency: Math.round(avgLatency),
        syncErrorRate: Math.round((errors.length / total) * 100),
        totalSynced: submitted.length,
        totalDelivered: delivered.length,
        totalPending: pending.length,
    };
}

// Demo data
export function getDemoConnections(): PlatformConnection[] {
    return [
        { id: "conn-1", platform: "SHOPIFY", storeDomain: "mystore.myshopify.com", isActive: true, lastSyncAt: new Date(Date.now() - 300000).toISOString(), ordersTracked: 847, trackingCoverage: 98 },
        { id: "conn-2", platform: "WOOCOMMERCE", storeDomain: "shop.mybusiness.com", isActive: true, lastSyncAt: new Date(Date.now() - 900000).toISOString(), ordersTracked: 312, trackingCoverage: 95 },
    ];
}

export function getDemoTrackingEntries(): TrackingSyncEntry[] {
    const now = Date.now();
    return [
        { id: "ts-1", platform: "SHOPIFY", platformOrderId: "SH-4521", paypalOrderId: "PP-9A2F", carrier: "USPS", trackingNumber: "9400111899223100001234", trackingUrl: "https://tools.usps.com/go/TrackConfirmAction?tLabels=9400111899223100001234", deliveryStatus: "DELIVERED", syncStatus: "CONFIRMED", submittedAt: new Date(now - 5 * 86400000).toISOString(), deliveredAt: new Date(now - 2 * 86400000).toISOString(), createdAt: new Date(now - 6 * 86400000).toISOString() },
        { id: "ts-2", platform: "SHOPIFY", platformOrderId: "SH-4522", paypalOrderId: "PP-8B3E", carrier: "UPS", trackingNumber: "1Z999AA10123456784", deliveryStatus: "IN_TRANSIT", syncStatus: "CONFIRMED", submittedAt: new Date(now - 2 * 86400000).toISOString(), createdAt: new Date(now - 3 * 86400000).toISOString() },
        { id: "ts-3", platform: "WOOCOMMERCE", platformOrderId: "WC-1089", paypalOrderId: "PP-7C4D", carrier: "FEDEX", trackingNumber: "794644790128", deliveryStatus: "DELIVERED", syncStatus: "CONFIRMED", submittedAt: new Date(now - 4 * 86400000).toISOString(), deliveredAt: new Date(now - 1 * 86400000).toISOString(), createdAt: new Date(now - 5 * 86400000).toISOString() },
        { id: "ts-4", platform: "SHOPIFY", platformOrderId: "SH-4523", carrier: "DHL", trackingNumber: "1234567890", deliveryStatus: "PENDING", syncStatus: "QUEUED", createdAt: new Date(now - 3600000).toISOString() },
        { id: "ts-5", platform: "WOOCOMMERCE", platformOrderId: "WC-1090", paypalOrderId: "PP-6D5E", carrier: "USPS", trackingNumber: "9400111899223100005678", deliveryStatus: "DELIVERED", syncStatus: "CONFIRMED", submittedAt: new Date(now - 7 * 86400000).toISOString(), deliveredAt: new Date(now - 4 * 86400000).toISOString(), createdAt: new Date(now - 8 * 86400000).toISOString() },
        { id: "ts-6", platform: "SHOPIFY", platformOrderId: "SH-4524", paypalOrderId: "PP-5E6F", carrier: "UPS", trackingNumber: "1Z999AA10123456799", deliveryStatus: "IN_TRANSIT", syncStatus: "SUBMITTED", submittedAt: new Date(now - 1 * 86400000).toISOString(), createdAt: new Date(now - 2 * 86400000).toISOString() },
        { id: "ts-7", platform: "SHOPIFY", platformOrderId: "SH-4519", carrier: "FEDEX", trackingNumber: "794644790999", deliveryStatus: "FAILED", syncStatus: "ERROR", syncError: "Invalid tracking format", createdAt: new Date(now - 4 * 86400000).toISOString() },
        { id: "ts-8", platform: "WOOCOMMERCE", platformOrderId: "WC-1088", paypalOrderId: "PP-4F7G", carrier: "DHL", trackingNumber: "5678901234", deliveryStatus: "DELIVERED", syncStatus: "CONFIRMED", submittedAt: new Date(now - 10 * 86400000).toISOString(), deliveredAt: new Date(now - 6 * 86400000).toISOString(), createdAt: new Date(now - 11 * 86400000).toISOString() },
    ];
}

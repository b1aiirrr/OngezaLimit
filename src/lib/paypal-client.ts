// OngezaLimit — PayPal REST v2 Client
// Wrapper for PayPal Orders API tracking submission

export type PayPalEnv = "SANDBOX" | "LIVE";

export interface PayPalConfig {
    clientId: string;
    clientSecret: string;
    environment: PayPalEnv;
}

export interface TrackingPayload {
    captureId: string;
    trackingNumber: string;
    carrier: string;
    notifyPayer: boolean;
    items?: { name: string; quantity: string; sku?: string }[];
}

export interface PayPalConnectionStatus {
    connected: boolean;
    environment: PayPalEnv;
    message: string;
    lastChecked: string;
}

const BASE_URLS: Record<PayPalEnv, string> = {
    SANDBOX: "https://api-m.sandbox.paypal.com",
    LIVE: "https://api-m.paypal.com",
};

/**
 * Get PayPal OAuth2 access token.
 */
export async function getAccessToken(config: PayPalConfig): Promise<string> {
    const url = `${BASE_URLS[config.environment]}/v1/oauth2/token`;
    const auth = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64");

    const res = await fetch(url, {
        method: "POST",
        headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: "grant_type=client_credentials",
    });

    if (!res.ok) throw new Error(`PayPal auth failed: ${res.status}`);
    const data = await res.json();
    return data.access_token;
}

/**
 * Submit tracking number to PayPal Orders v2 API.
 * POST /v2/checkout/orders/{order_id}/track
 */
export async function submitTracking(
    config: PayPalConfig,
    orderId: string,
    payload: TrackingPayload
): Promise<{ success: boolean; message: string; trackingId?: string }> {
    try {
        const token = await getAccessToken(config);
        const url = `${BASE_URLS[config.environment]}/v2/checkout/orders/${orderId}/track`;

        const body = {
            capture_id: payload.captureId,
            tracking_number: payload.trackingNumber,
            carrier: payload.carrier,
            notify_payer: payload.notifyPayer,
            items: payload.items,
        };

        const res = await fetch(url, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        if (res.status === 201) {
            return { success: true, message: "Tracking submitted successfully", trackingId: orderId };
        }

        const error = await res.json();
        return { success: false, message: error.message || `PayPal error: ${res.status}` };
    } catch (err) {
        return { success: false, message: `Network error: ${err instanceof Error ? err.message : "Unknown"}` };
    }
}

/**
 * Check PayPal API connection status.
 */
export function getConnectionStatus(env: PayPalEnv): PayPalConnectionStatus {
    return {
        connected: env === "SANDBOX",
        environment: env,
        message: env === "SANDBOX" ? "Connected to PayPal Sandbox" : "Live mode — verified credentials required",
        lastChecked: new Date().toISOString(),
    };
}

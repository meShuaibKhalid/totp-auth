import * as OTPAuth from "otpauth";

export interface TOTPConfig {
    secret: string;
    algorithm?: "SHA1" | "SHA256" | "SHA512";
    digits?: number;
    period?: number;
}

/**
 * Generate a token for a given secret and config.
 * Uses the system time.
 */
export function generateToken(config: TOTPConfig): string {
    // otpauth expects 'SHA1', 'SHA256' etc.
    // Our types align.

    const totp = new OTPAuth.TOTP({
        secret: OTPAuth.Secret.fromBase32(config.secret),
        algorithm: config.algorithm || "SHA1",
        digits: config.digits || 6,
        period: config.period || 30,
    });

    return totp.generate();
}

/**
 * Get remaining seconds for the current period.
 */
export function getRemainingSeconds(period: number = 30): number {
    const epoch = Math.round(Date.now() / 1000.0);
    return period - (epoch % period);
}

/**
 * Progress (0 to 1) for the current period.
 */
export function getProgress(period: number = 30): number {
    const remaining = getRemainingSeconds(period);
    return remaining / period;
}

/**
 * Validates a potential Base32 secret.
 * Returns true if valid, false otherwise.
 */
export function validateSecret(secret: string): boolean {
    if (!secret) return false;
    // Basic Regex for Base32 (RFC 4648) - A-Z, 2-7, case insensitive, padding = allowed
    // However, otpauth is robust. Let's try to instantiate a Secret.
    try {
        OTPAuth.Secret.fromBase32(secret);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Parse an otpauth:// URI
 */
export function parseOtpUri(uri: string) {
    try {
        const parsed = OTPAuth.URI.parse(uri);
        return {
            issuer: parsed.issuer || "",
            label: parsed.label || "",
            secret: parsed.secret.base32, // We store Base32 string
            algorithm: parsed.algorithm ? parsed.algorithm.toUpperCase() : "SHA1",
            digits: parsed.digits || 6,
            period: "period" in parsed ? parsed.period : 30,
            type: "totp", // We focus on TOTP for now
        };
    } catch (e) {
        console.error("Invalid OTP URI", e);
        return null;
    }
}

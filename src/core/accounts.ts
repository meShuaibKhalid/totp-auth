import { randomUUID } from "expo-crypto";
import * as TOTP from "../storage/../core/security/totp";
import * as DB from "../storage/db";
import * as Secure from "../storage/secure";

export interface Account {
    id: string;
    issuer: string;
    label: string;
    secret: string;
    algorithm: string;
    digits: number;
    period: number;
    type: "totp" | "hotp";
    counter?: number;
    icon?: string;
    // Computed helpers (not stored)
    currentCode?: string;
    progress?: number;
}

/**
 * loads all accounts fully hydrated with secrets.
 * SECURITY WARNING: Takes secrets out of secure storage into memory.
 * Keep these in memory only as long as needed (e.g. while app is unlocked and in foreground).
 */
export async function getAllAccounts(): Promise<Account[]> {
    // 1. Load Metadata
    const metadatas = await DB.getAccounts();

    // 2. Load Secrets Blob
    const secretMap = await Secure.loadSecrets();

    // 3. Merge
    const accounts: Account[] = [];

    for (const meta of metadatas) {
        const secret = secretMap[meta.id];
        if (secret) {
            accounts.push({
                ...meta,
                secret,
                algorithm: meta.algorithm || "SHA1", // Ensure defaults
                digits: meta.digits || 6,
                period: meta.period || 30,
            } as Account);
        } else {
            console.warn(`Account ${meta.id} has metadata but no secret. orphan?`);
            // Optional: Maybe show as "Corrupted" or just hide?
            // Safest to hide or flag.
        }
    }

    return accounts;
}

/**
 * Creates a new account.
 * Handles splitting sensitive/non-sensitive data.
 */
export async function createAccount(params: {
    issuer: string;
    label: string;
    secret: string;
    algorithm?: string;
    digits?: number;
    period?: number;
    icon?: string;
}): Promise<Account> {
    const id = randomUUID();
    const secret = params.secret.replace(/\s/g, "").toUpperCase(); // Normalize

    // Validate Secret
    if (!TOTP.validateSecret(secret)) {
        throw new Error("Invalid Base32 Secret");
    }

    // 1. Save to Secure Storage
    const currentSecrets = await Secure.loadSecrets();
    currentSecrets[id] = secret;
    await Secure.saveSecrets(currentSecrets);

    // 2. Save to DB
    const metadata: DB.AccountMetadata = {
        id,
        issuer: params.issuer || "Unknown",
        label: params.label || "Account",
        algorithm: params.algorithm || "SHA1",
        digits: params.digits || 6,
        period: params.period || 30,
        type: "totp",
        icon: params.icon,
        order_index: Object.keys(currentSecrets).length, // simple append
        created_at: Date.now(),
    };

    await DB.addAccount(metadata);

    return { ...metadata, secret };
}

/**
 * Delete account.
 */
export async function deleteAccount(id: string): Promise<void> {
    // 1. Remove from Secure
    const currentSecrets = await Secure.loadSecrets();
    if (currentSecrets[id]) {
        delete currentSecrets[id];
        await Secure.saveSecrets(currentSecrets);
    }

    // 2. Remove from DB
    await DB.deleteAccount(id);
}

/**
 * Force strict memory cleanup (Best effort in JS)
 * Call this when locking the app.
 */
export function wipeMemory(accounts: Account[]) {
    // Overwrite secrets in memory?
    // In JS strings are immutable, so we can't truly zero them out,
    // but we can release references.
    accounts.length = 0;
}

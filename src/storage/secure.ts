import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Keys for our secure storage
export const STORAGE_KEYS = {
    SECRETS: "g_auth_secrets_v1",
    APP_LOCK_PIN: "g_auth_pin_v1",
    BIOMETRIC_PREF: "g_auth_bio_enabled",
    THEME_MODE: "g_auth_theme_pref",
};

/**
 * Save a value securely.
 * On iOS, this stores in Keychain.
 * On Android, this stores in EncryptedSharedPreferences.
 */
export async function saveSecure(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
        // Fallback for web dev (NOT FOR PRODUCTION)
        console.warn(
            "SecureStore is not available on web. Using localStorage (INSECURE).",
        );
        localStorage.setItem(key, value);
        return;
    }

    await SecureStore.setItemAsync(key, value, {
        keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK, // Accessible when device is unlocked
    });
}

/**
 * Retrieve a value securely.
 */
export async function getSecure(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
        return localStorage.getItem(key);
    }

    return await SecureStore.getItemAsync(key);
}

/**
 * Delete a value.
 */
export async function deleteSecure(key: string): Promise<void> {
    if (Platform.OS === "web") {
        localStorage.removeItem(key);
        return;
    }

    await SecureStore.deleteItemAsync(key);
}

/**
 * Store a map of secrets (ID -> SecretKey) securely by serializing to JSON.
 * We store the WHOLE blob of secrets encrypted.
 *
 * NOTE: For a production app with huge number of accounts, we might chunk this,
 * but for a typical authenticator (10-50 accounts), one JSON blob is fine and efficiently cached by OS.
 */
export async function saveSecrets(
    secrets: Record<string, string>,
): Promise<void> {
    const json = JSON.stringify(secrets);
    await saveSecure(STORAGE_KEYS.SECRETS, json);
}

/**
 * Load all secrets. Returns empty object if none exist.
 */
export async function loadSecrets(): Promise<Record<string, string>> {
    const json = await getSecure(STORAGE_KEYS.SECRETS);
    if (!json) return {};

    try {
        return JSON.parse(json);
    } catch (e) {
        console.error("Failed to parse secrets JSON", e);
        return {};
    }
}

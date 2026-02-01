import * as LocalAuthentication from "expo-local-authentication";
import { AppStateStatus } from "react-native";

// Configuration
const LOCK_TIMEOUT_MS = 60 * 1000; // 1 minute background timeout
let lastBackgroundTimestamp = 0;
let isLocked = true; // Default to locked on cold start

import { getSecure, saveSecure } from "../../storage/secure";
// We should persist this preference.
export type LockType = "bio" | "pin" | "none";
const LOCK_TYPE_KEY = "g_auth_lock_type";

export async function getLockType(): Promise<LockType> {
    const type = await getSecure(LOCK_TYPE_KEY);
    return (type as LockType) || "bio";
}

export async function setLockType(type: LockType) {
    await saveSecure(LOCK_TYPE_KEY, type);
}

/**
 * Check if the device hardware supports biometrics.
 */
export async function isBiometricsSupported(): Promise<boolean> {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
}

/**
 * Authenticate the user.
 * Returns true if successful (or if authentication is disabled/not set up yet), false otherwise.
 */
export async function authenticateUser(
    reason: string = "Access your G-Auth Accounts",
): Promise<boolean> {
    const type = await getLockType();
    if (type === "none") return true;

    if (type === "bio") {
        const hasHardware = await isBiometricsSupported();
        // If set to bio but no hardware, fallback to nothing or warn?
        // Default to device security if hardware present
        if (hasHardware) {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: reason,
                fallbackLabel: "Use Device Passcode",
                disableDeviceFallback: false,
            });
            return result.success;
        }
        return true;
    }

    // For PIN, we just rely on device passcode for now (simplest secure "PIN")
    const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        disableDeviceFallback: false,
    });
    return result.success;
}

/**
 * Hook to handle app state changes for auto-lock.
 * Call this in the root component.
 */
export function handleAppStateChange(nextAppState: AppStateStatus) {
    if (nextAppState === "background" || nextAppState === "inactive") {
        lastBackgroundTimestamp = Date.now();
    } else if (nextAppState === "active") {
        const now = Date.now();
        if (
            lastBackgroundTimestamp > 0 &&
            now - lastBackgroundTimestamp > LOCK_TIMEOUT_MS
        ) {
            isLocked = true;
            // You should trigger a re-auth flow here via a global state or event
        }
        lastBackgroundTimestamp = 0;
    }
}

export function getIsLocked() {
    return isLocked;
}

export function setIsLocked(locked: boolean) {
    isLocked = locked;
}

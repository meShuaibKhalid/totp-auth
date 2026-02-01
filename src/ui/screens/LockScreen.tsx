import { Ionicons } from "@expo/vector-icons"; // Fallback
import { SymbolView } from "expo-symbols"; // iOS SF Symbols via expo-symbols
import React, { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../../constants/theme";
import * as Lock from "../../core/security/lock";

export default function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [error, setError] = useState<string | null>(null);

  const handleAuth = async () => {
    setError(null);
    try {
      const success = await Lock.authenticateUser();
      if (success) {
        onUnlock();
      } else {
        setError("Authentication failed");
      }
    } catch (e) {
      setError("An error occurred");
    }
  };

  useEffect(() => {
    // Auto-prompt on mount
    handleAuth();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        {Platform.OS === "ios" ? (
          <SymbolView
            name="lock.shield.fill"
            tintColor={Colors.dark.primary}
            size={80}
          />
        ) : (
          <Ionicons
            name="shield-checkmark"
            size={80}
            color={Colors.dark.primary}
          />
        )}
      </View>

      <Text style={styles.title}>G-Auth Locked</Text>
      <Text style={styles.subtitle}>Authenticate to access your codes</Text>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          pressed && styles.buttonPressed,
        ]}
        onPress={handleAuth}
      >
        <Text style={styles.buttonText}>Unlock</Text>
      </Pressable>

      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.dark.background, // Always dark for premium feel or match system
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  iconContainer: {
    marginBottom: 32,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.dark.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: Colors.dark.text,
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.dark.textSecondary,
    marginBottom: 48,
    textAlign: "center",
  },
  button: {
    backgroundColor: Colors.dark.secondary,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    width: "100%",
    maxWidth: 300,
    alignItems: "center",
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
  },
  error: {
    marginTop: 24,
    color: Colors.dark.error,
    fontSize: 14,
  },
});

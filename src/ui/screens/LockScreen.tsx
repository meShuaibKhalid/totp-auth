import { Ionicons } from "@expo/vector-icons"; // Fallback
import { SymbolView } from "expo-symbols"; // iOS SF Symbols via expo-symbols
import React, { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../../constants/theme";
import * as Lock from "../../core/security/lock";
import { useThemeColor } from "@/hooks/use-theme-color";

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

  const backgroundColor = useThemeColor({}, "background");
  const primaryColor = useThemeColor({}, "text"); // Icon color
  const surfaceHighlightColor = useThemeColor({}, "surfaceHighlight");
  const textColor = useThemeColor({}, "text");
  const textSecondaryColor = useThemeColor({}, "textSecondary");
  const secondaryColor = useThemeColor({}, "secondary");
  const errorColor = useThemeColor({}, "error");

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <View style={[styles.iconContainer, { backgroundColor: surfaceHighlightColor }]}>
        {Platform.OS === "ios" ? (
          <SymbolView
            name="lock.shield.fill"
            tintColor={primaryColor}
            size={80}
          />
        ) : (
          <Ionicons
            name="shield-checkmark"
            size={80}
            color={primaryColor}
          />
        )}
      </View>

      <Text style={[styles.title, { color: textColor }]}>G-Auth Locked</Text>
      <Text style={[styles.subtitle, { color: textSecondaryColor }]}>Authenticate to access your codes</Text>

      <Pressable
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: secondaryColor },
          pressed && styles.buttonPressed,
        ]}
        onPress={handleAuth}
      >
        <Text style={styles.buttonText}>Unlock</Text>
      </Pressable>

      {error && <Text style={[styles.error, { color: errorColor }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  iconContainer: {
    marginBottom: 32,
    width: 120,
    height: 120,
    borderRadius: 60,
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
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 48,
    textAlign: "center",
  },
  button: {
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
    fontSize: 14,
  },
});

import { Ionicons } from "@expo/vector-icons";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import * as Accounts from "@/src/core/accounts";
import * as TOTP from "@/src/core/security/totp";

export default function AddAccountScreen() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);

  // Manual Entry Form State (Simplified for now)
  const [manualMode, setManualMode] = useState(false);
  const [issuer, setIssuer] = useState("");
  const [label, setLabel] = useState("");
  const [secret, setSecret] = useState("");

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    setScanning(false);
    // 1. Parse URI
    if (!data.startsWith("otpauth://")) {
      alert("Invalid QR Code");
      return;
    }

    const parsed = TOTP.parseOtpUri(data);
    if (!parsed) {
      alert("Could not parse OTP details");
      return;
    }

    try {
      await Accounts.createAccount(parsed);
      router.dismiss();
    } catch (e) {
      alert("Failed to save account");
      console.error(e);
    }
  };

  const handleManualSubmit = async () => {
    if (!issuer || !label || !secret) {
      alert("Please fill all fields");
      return;
    }

    // Validate secret
    if (!TOTP.validateSecret(secret.replace(/\s/g, "").toUpperCase())) {
      alert("Invalid Secret Key (Base32)");
      return;
    }

    try {
      await Accounts.createAccount({
        issuer,
        label,
        secret,
      });
      router.dismiss();
    } catch (e) {
      alert("Failed to save");
    }
  };

  const startScan = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) return;
    }
    setScanning(true);
  };

  if (scanning) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView
          style={StyleSheet.absoluteFillObject}
          onBarcodeScanned={handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
        />
        <Pressable style={styles.closeBtn} onPress={() => setScanning(false)}>
          <Ionicons name="close" size={32} color="#FFF" />
        </Pressable>
        <View style={styles.overlay}>
          <ThemedText style={{ color: "#FFF" }}>
            Scan a Setup QR Code
          </ThemedText>
        </View>
      </View>
    );
  }

  if (manualMode) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.header}>
          <Pressable
            onPress={() => setManualMode(false)}
            style={{ marginBottom: 16 }}
          >
            <Ionicons name="arrow-back" size={24} color={Colors.dark.text} />
          </Pressable>
          <ThemedText type="title">Enter Details</ThemedText>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Issuer (e.g. Google)</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Provider"
              placeholderTextColor="#666"
              value={issuer}
              onChangeText={setIssuer}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>
              Account Name (e.g. bob@gmail.com)
            </ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Email or User"
              placeholderTextColor="#666"
              value={label}
              onChangeText={setLabel}
            />
          </View>

          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>Secret Key</ThemedText>
            <TextInput
              style={styles.input}
              placeholder="Base32 Key"
              placeholderTextColor="#666"
              value={secret}
              onChangeText={setSecret}
              autoCapitalize="characters"
            />
          </View>

          <Pressable style={styles.saveBtn} onPress={handleManualSubmit}>
            <Text style={styles.saveBtnText}>Save Account</Text>
          </Pressable>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Add Security Key</ThemedText>
        <ThemedText style={styles.subtitle}>
          Secure your accounts with 2-Factor Authentication.
        </ThemedText>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          onPress={startScan}
        >
          <View style={styles.iconBox}>
            <Ionicons
              name="qr-code-outline"
              size={32}
              color={Colors.dark.text}
            />
          </View>
          <View style={styles.btnText}>
            <ThemedText type="subtitle">Scan QR Code</ThemedText>
            <ThemedText style={styles.btnSub}>Use camera to scan</ThemedText>
          </View>
          <Ionicons
            name="chevron-forward"
            size={24}
            color={Colors.dark.textTertiary}
          />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.actionBtn, pressed && styles.pressed]}
          onPress={() => setManualMode(true)}
        >
          <View style={styles.iconBox}>
            <Ionicons
              name="keypad-outline"
              size={32}
              color={Colors.dark.text}
            />
          </View>
          <View style={styles.btnText}>
            <ThemedText type="subtitle">Enter Manually</ThemedText>
            <ThemedText style={styles.btnSub}>Type in secret key</ThemedText>
          </View>
          <Ionicons
            name="chevron-forward"
            size={24}
            color={Colors.dark.textTertiary}
          />
        </Pressable>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: Colors.dark.background,
  },
  header: {
    marginBottom: 48,
  },
  subtitle: {
    marginTop: 8,
    color: Colors.dark.textSecondary,
    fontSize: 16,
  },
  actions: {
    gap: 16,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.dark.surface,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.dark.border,
  },
  pressed: {
    backgroundColor: Colors.dark.surfaceHighlight,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: Colors.dark.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  btnText: {
    flex: 1,
  },
  btnSub: {
    color: Colors.dark.textSecondary,
    marginTop: 4,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  closeBtn: {
    position: "absolute",
    top: 50,
    right: 24,
    padding: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
  },
  overlay: {
    position: "absolute",
    bottom: 80,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.6)",
    padding: 12,
    borderRadius: 8,
  },
  form: {
    marginTop: 20,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
    fontWeight: "600",
  },
  input: {
    backgroundColor: Colors.dark.surface,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    borderRadius: 12,
    padding: 16,
    color: Colors.dark.text,
    fontSize: 16,
  },
  saveBtn: {
    backgroundColor: Colors.dark.secondary,
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  saveBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
});

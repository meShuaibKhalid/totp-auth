import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors } from "@/constants/theme";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import * as Backup from "../../src/core/backup";
import * as Lock from "../../src/core/security/lock";

import { useThemeColor } from "@/hooks/use-theme-color";
import { ThemePreference, useTheme } from "@/src/context/ThemeContext";
import { ActionSheet } from "@/components/ui/action-sheet";
import { PasswordRequestModal } from "@/components/ui/password-request-modal";

export default function SettingsScreen() {
  const { themePreference, setThemePreference } = useTheme();
  const [lockType, setLockType] = useState<Lock.LockType>("none");
  const [themeSheetVisible, setThemeSheetVisible] = useState(false);
  const [lockSheetVisible, setLockSheetVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [modalMode, setModalMode] = useState<"export" | "import">("export");
  const [importUri, setImportUri] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      Lock.getLockType().then(setLockType);
    }, []),
  );

  const handleLockTypeChange = () => {
    setLockSheetVisible(true);
  };

  const updateLock = async (type: Lock.LockType) => {
    await Lock.setLockType(type);
    setLockType(type);
  };

  const handleThemeChange = () => {
    setThemeSheetVisible(true);
  };

  const getThemeLabel = () => {
    if (themePreference === "light") return "Light";
    if (themePreference === "dark") return "Dark";
    return "System";
  };

  const handleExport = () => {
    setModalMode("export");
    setPasswordModalVisible(true);
  };

  const executeExport = async (password: string) => {
    try {
      await Backup.exportEncryptedBackup(password);
      setPasswordModalVisible(false);
    } catch (e) {
      Alert.alert("Export Failed", String(e));
    }
  };

  const handleImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      setImportUri(result.assets[0].uri);
      setModalMode("import");
      setPasswordModalVisible(true);
    } catch (e) {
      console.error(e);
    }
  };

  const executeImport = async (password: string) => {
    if (!importUri) return;

    try {
      const count = await Backup.importEncryptedBackup(importUri, password);
      setPasswordModalVisible(false);
      Alert.alert("Success", `Restored ${count} accounts.`);
    } catch (e) {
      Alert.alert("Error", "Failed to restore. Check password.");
    }
  };

  const showPrivacy = () => {
    Alert.alert(
      "Privacy Policy",
      "G-Auth stores all your secrets locally on your device, encrypted using secure hardware-backed storage.\n\nWe do NOT collect, transmit, or share any personal data or usage analytics.\n\nYour secrets never leave this device unless you explicitly export a backup file.",
      [{ text: "OK" }],
    );
  };

  const getLockLabel = () => {
    if (lockType === "bio") return "Biometrics";
    if (lockType === "pin") return "Device Passcode";
    return "Disabled";
  };

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  
  return (
    <ThemedView style={[styles.container, { backgroundColor }]}>
      <View style={styles.header}>
        <ThemedText type="title">Settings</ThemedText>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Appearance">
          <SettingsItem
            icon="color-palette"
            label="Theme"
            value={getThemeLabel()}
            onPress={handleThemeChange}
          />
        </Section>

        <Section title="Security">
          <SettingsItem
            icon="finger-print"
            label="App Lock"
            value={getLockLabel()}
            onPress={handleLockTypeChange}
          />
        </Section>

        <Section title="Data">
          <SettingsItem
            icon="cloud-upload"
            label="Backup (Export)"
            onPress={handleExport}
          />
          <SettingsItem
            icon="cloud-download"
            label="Restore (Import)"
            onPress={handleImport}
          />
        </Section>

        <Section title="About">
          <SettingsItem
            icon="information-circle"
            label="Version"
            value="1.0.0"
          />
          <SettingsItem
            icon="document-text"
            label="Privacy Policy"
            onPress={showPrivacy}
          />
        </Section>
      </ScrollView>

      <ActionSheet
        visible={themeSheetVisible}
        onClose={() => setThemeSheetVisible(false)}
        title="Choose Theme"
        options={[
          { 
            label: "System Default", 
            onPress: () => setThemePreference("system"),
            icon: "settings-outline"
          },
          { 
            label: "Light Mode", 
            onPress: () => setThemePreference("light"),
            icon: "sunny-outline"
          },
          { 
            label: "Dark Mode", 
            onPress: () => setThemePreference("dark"),
            icon: "moon-outline" 
          },
        ]}
      />

      <ActionSheet
        visible={lockSheetVisible}
        onClose={() => setLockSheetVisible(false)}
        title="App Lock Method"
        options={[
          { 
            label: "Biometrics (FaceID/TouchID)", 
            onPress: () => updateLock("bio"),
            icon: "finger-print-outline"
          },
          { 
            label: "Device Passcode", 
            onPress: () => updateLock("pin"),
            icon: "keypad-outline"
          },
          { 
            label: "None", 
            onPress: () => updateLock("none"),
            isDestructive: true,
            icon: "lock-open-outline"
          },
        ]}
      />
      
      <PasswordRequestModal
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
        onSubmit={modalMode === "export" ? executeExport : executeImport}
        title={modalMode === "export" ? "Set Backup Password" : "Enter Backup Password"}
        subtitle={modalMode === "export" ? "This password will be required to restore your accounts." : "Enter the password used to encrypt this backup."}
        submitLabel={modalMode === "export" ? "Export" : "Restore"}
      />
    </ThemedView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const sectionTitleColor = useThemeColor({}, "textTertiary");
  const backgroundColor = useThemeColor({}, "surface");

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: sectionTitleColor }]}>{title.toUpperCase()}</Text>
      <View style={[styles.sectionContent, { backgroundColor }]}>{children}</View>
    </View>
  );
}

function SettingsItem({
  icon,
  label,
  value,
  onPress,
}: {
  icon: any;
  label: string;
  value?: string;
  onPress?: () => void;
}) {
  const backgroundColor = useThemeColor({}, "surface");
  const pressedColor = useThemeColor({}, "surfaceHighlight");
  const textColor = useThemeColor({}, "text");
  const textSecondaryColor = useThemeColor({}, "textSecondary");
  const iconColor = useThemeColor({}, "text");
  const iconBgColor = useThemeColor({}, "surfaceHighlight");
  const borderColor = useThemeColor({}, "border");

  return (
    <Pressable
      style={({ pressed }) => [
        styles.item,
        { borderBottomColor: borderColor },
        pressed && { backgroundColor: pressedColor },
      ]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.itemLeft}>
        <View style={[styles.iconBox, { backgroundColor: iconBgColor }]}>
          <Ionicons name={icon} size={20} color={iconColor} />
        </View>
        <Text style={[styles.itemLabel, { color: textColor }]}>{label}</Text>
      </View>
      <View style={styles.itemRight}>
        {value && <Text style={[styles.itemValue, { color: textSecondaryColor }]}>{value}</Text>}
        {onPress && (
          <Ionicons
            name="chevron-forward"
            size={16}
            color={useThemeColor({}, "textTertiary")}
          />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  content: {
    padding: 24,
    paddingTop: 0,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 12,
    letterSpacing: 1,
  },
  sectionContent: {
    borderRadius: 16,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  itemLabel: {
    fontSize: 16,
  },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  itemValue: {
    fontSize: 16,
  },
});

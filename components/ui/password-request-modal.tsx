import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { useThemeColor } from "@/hooks/use-theme-color";

interface PasswordRequestModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (password: string) => void;
  title: string;
  subtitle?: string;
  submitLabel?: string;
}

export function PasswordRequestModal({
  visible,
  onClose,
  onSubmit,
  title,
  subtitle,
  submitLabel = "Submit",
}: PasswordRequestModalProps) {
  const [password, setPassword] = useState("");
  
  const backgroundColor = useThemeColor({}, "surface");
  const textColor = useThemeColor({}, "text");
  const inputBg = useThemeColor({}, "background");
  const borderColor = useThemeColor({}, "border");
  const primaryColor = useThemeColor({}, "tint");
  const surfaceHighlight = useThemeColor({}, "surfaceHighlight");

  const handleSubmit = () => {
    if (!password) return;
    onSubmit(password);
    setPassword(""); // Reset
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={[styles.card, { backgroundColor }]}>
          <View style={styles.header}>
            <ThemedText type="subtitle">{title}</ThemedText>
            {subtitle && (
              <ThemedText style={[styles.subtitle, { color: useThemeColor({}, "textSecondary") }]}>
                {subtitle}
              </ThemedText>
            )}
          </View>

          <TextInput
            style={[
              styles.input,
              { 
                backgroundColor: inputBg, 
                borderColor, 
                color: textColor 
              }
            ]}
            placeholder="Enter Password"
            placeholderTextColor="#999"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            autoFocus={visible}
          />

          <View style={styles.footer}>
            <Pressable 
              style={[styles.btn, styles.cancelBtn, { backgroundColor: surfaceHighlight }]}
              onPress={onClose}
            >
              <ThemedText>Cancel</ThemedText>
            </Pressable>
            
            <Pressable 
              style={[styles.btn, styles.submitBtn, { backgroundColor: primaryColor }]}
              onPress={handleSubmit}
            >
              <ThemedText style={{ color: "#FFF", fontWeight: "bold" }}>{submitLabel}</ThemedText>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 24,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  header: {
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 24,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
  },
  btn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtn: {
    //
  },
  submitBtn: {
    //
  },
});

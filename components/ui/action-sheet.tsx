import React from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useThemeColor } from "@/hooks/use-theme-color";
import { Ionicons } from "@expo/vector-icons";

interface ActionSheetOption {
  label: string;
  onPress: () => void;
  isDestructive?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
}

interface ActionSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  options: ActionSheetOption[];
}

export function ActionSheet({
  visible,
  onClose,
  title,
  options,
}: ActionSheetProps) {
  const backgroundColor = useThemeColor({}, "surface");
  const textColor = useThemeColor({}, "text");
  const borderTopColor = useThemeColor({}, "border");
  const destructiveColor = useThemeColor({}, "error");
  const overlayColor = "rgba(0,0,0,0.5)";
  const itemPressedColor = useThemeColor({}, "surfaceHighlight");

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlayContainer}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={[styles.sheet, { backgroundColor, borderTopColor }]}>
          {title && (
            <View style={styles.header}>
              <Text style={[styles.title, { color: textColor }]}>{title}</Text>
            </View>
          )}

          {options.map((option, index) => (
            <Pressable
              key={index}
              style={({ pressed }) => [
                styles.option,
                pressed && { backgroundColor: itemPressedColor },
              ]}
              onPress={() => {
                option.onPress();
                onClose();
              }}
            >
              <View style={styles.optionContent}>
                {option.icon && (
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={option.isDestructive ? destructiveColor : textColor}
                    style={{ marginRight: 12 }}
                  />
                )}
                <Text
                  style={[
                    styles.optionText,
                    { color: option.isDestructive ? destructiveColor : textColor },
                  ]}
                >
                  {option.label}
                </Text>
              </View>
            </Pressable>
          ))}
          
          <Pressable
             style={({ pressed }) => [
                styles.cancelButton,
                pressed && { backgroundColor: itemPressedColor },
              ]}
            onPress={onClose}
          >
            <Text style={[styles.cancelText, { color: textColor }]}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  header: {
    padding: 16,
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(150,150,150,0.2)",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.7,
  },
  option: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(150,150,150,0.1)",
  },
  optionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  optionText: {
    fontSize: 17,
  },
  cancelButton: {
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  cancelText: {
    fontSize: 17,
    fontWeight: "600",
  },
});

import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Colors } from "../../../constants/theme";
import { Account } from "../../core/accounts";
import * as TOTP from "../../core/security/totp";
import { useThemeColor } from "@/hooks/use-theme-color";

interface Props {
  account: Account;
  onLongPress?: () => void;
}

export default function AccountRow({ account, onLongPress }: Props) {
  const [code, setCode] = useState("000 000");
  const [remaining, setRemaining] = useState(30);
  const [progress, setProgress] = useState(1);
  const progressAnim = useSharedValue(1);

  const update = () => {
    // 1. Generate core params
    const token = TOTP.generateToken({
      secret: account.secret,
      algorithm: account.algorithm as any,
      digits: account.digits,
      period: account.period,
    });

    // Format: 123 456
    const half = Math.ceil(token.length / 2);
    const formatted = `${token.slice(0, half)} ${token.slice(half)}`;

    setCode(formatted);

    // 2. Timing
    const rem = TOTP.getRemainingSeconds(account.period);
    const prog = TOTP.getProgress(account.period);

    setRemaining(rem);
    setProgress(prog); // 0..1

    // Animate the progress bar directly
    progressAnim.value = withTiming(prog, {
      duration: 1000,
      easing: Easing.linear,
    });
  };

  useEffect(() => {
    update(); // Immediate
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [account]);

  const copyToClipboard = async () => {
    await Clipboard.setStringAsync(code.replace(/ /g, ""));
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progressAnim.value * 100}%`,
    };
  });

  const surfaceColor = useThemeColor({}, "surface");
  const borderColor = useThemeColor({}, "border");
  const surfaceHighlightColor = useThemeColor({}, "surfaceHighlight");
  const textColor = useThemeColor({}, "text");
  const textSecondaryColor = useThemeColor({}, "textSecondary");
  const textTertiaryColor = useThemeColor({}, "textTertiary");
  const primaryColor = useThemeColor({}, "text"); // Was primary/slate, now text
  const errorColor = useThemeColor({}, "error");
  const secondaryColor = useThemeColor({}, "secondary");
  const codeColor = useThemeColor({}, "tint");

  return (
    <Pressable 
      style={[styles.container, { backgroundColor: surfaceColor, borderColor }]} 
      onPress={copyToClipboard}
      onLongPress={onLongPress}
      delayLongPress={500}
    >
      <View style={styles.header}>
        <View style={[styles.iconPlaceholder, { backgroundColor: surfaceHighlightColor }]}>
          <Text style={[styles.iconText, { color: textColor }]}>
            {account.issuer?.charAt(0) || "?"}
          </Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.issuer, { color: textSecondaryColor }]}>{account.issuer}</Text>
          <Text style={[styles.label, { color: textColor }]}>{account.label}</Text>
        </View>
      </View>

      <View style={styles.codeContainer}>
        <Text style={[styles.code, { color: codeColor }]}>{code}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.timerContainer}>
          <Text style={[styles.timerText, { color: textTertiaryColor }, remaining < 5 && { color: errorColor, fontWeight: 'bold' }]}>
            {remaining}s
          </Text>
        </View>
      </View>

      {/* Progress Bar (Since we assume no SVG for ring yet) */}
      <View style={[styles.progressTrack, { backgroundColor: surfaceHighlightColor }]}>
        <Animated.View
          style={[
            styles.progressBar,
            animatedStyle,
            { backgroundColor: secondaryColor },
            remaining < 5 && { backgroundColor: errorColor },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden", // for progress bar
    position: "relative",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  iconPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
    fontWeight: "bold",
  },
  info: {
    flex: 1,
  },
  issuer: {
    fontSize: 14,
    fontWeight: "500",
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
  },
  codeContainer: {
    alignItems: "flex-start",
    marginBottom: 8,
  },
  code: {
    fontSize: 32,
    fontWeight: "800", // Monospaced feel
    letterSpacing: 2,
    fontVariant: ["tabular-nums"],
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  timerContainer: {
    //
  },
  timerText: {
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
  timerUrgent: {
    fontWeight: "bold",
  },
  progressTrack: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  progressBar: {
    height: "100%",
  },
  progressUrgent: {
    // handled inline
  },
});

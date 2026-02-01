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

interface Props {
  account: Account;
}

export default function AccountRow({ account }: Props) {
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

  return (
    <Pressable style={styles.container} onPress={copyToClipboard}>
      <View style={styles.header}>
        <View style={styles.iconPlaceholder}>
          <Text style={styles.iconText}>
            {account.issuer?.charAt(0) || "?"}
          </Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.issuer}>{account.issuer}</Text>
          <Text style={styles.label}>{account.label}</Text>
        </View>
      </View>

      <View style={styles.codeContainer}>
        <Text style={styles.code}>{code}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.timerContainer}>
          <Text style={[styles.timerText, remaining < 5 && styles.timerUrgent]}>
            {remaining}s
          </Text>
        </View>
      </View>

      {/* Progress Bar (Since we assume no SVG for ring yet) */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressBar,
            animatedStyle,
            remaining < 5 && styles.progressUrgent,
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.dark.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.dark.border,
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
    backgroundColor: Colors.dark.surfaceHighlight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  iconText: {
    color: Colors.dark.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  info: {
    flex: 1,
  },
  issuer: {
    color: Colors.dark.textSecondary,
    fontSize: 14,
    fontWeight: "500",
  },
  label: {
    color: Colors.dark.text,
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
    color: Colors.dark.primary, // Pure white/slate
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
    color: Colors.dark.textTertiary,
    fontVariant: ["tabular-nums"],
  },
  timerUrgent: {
    color: Colors.dark.error,
    fontWeight: "bold",
  },
  progressTrack: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: Colors.dark.surfaceHighlight,
  },
  progressBar: {
    height: "100%",
    backgroundColor: Colors.dark.secondary,
  },
  progressUrgent: {
    backgroundColor: Colors.dark.error,
  },
});

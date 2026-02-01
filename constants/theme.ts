/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from "react-native";

const tintColorLight = "#0a7ea4";
const tintColorDark = "#fff";

export const Colors = {
  light: {
    text: "#0F172A", // Slate 900
    textSecondary: "#334155", // Slate 700
    textTertiary: "#64748B", // Slate 500
    background: "#F8FAFC", // Slate 50
    surface: "#FFFFFF",
    surfaceHighlight: "#F1F5F9", // Slate 100
    primary: "#0F172A", // Slate 900
    primaryForeground: "#FFFFFF",
    secondary: "#3B82F6", // Blue 500
    secondaryForeground: "#FFFFFF",
    border: "#E2E8F0", // Slate 200
    error: "#EF4444",
    success: "#10B981",
    warning: "#F59E0B",
    tint: "#0F172A",
    icon: "#64748B",
    tabIconDefault: "#94A3B8",
    tabIconSelected: "#0F172A",
    overlay: "rgba(51, 65, 85, 0.5)", // Slate 700 with opacity
  },
  dark: {
    text: "#F8FAFC", // Slate 50
    textSecondary: "#CBD5E1", // Slate 300
    textTertiary: "#94A3B8", // Slate 400
    background: "#020617", // Slate 950 (Deep dark blue)
    surface: "#0F172A", // Slate 900
    surfaceHighlight: "#1E293B", // Slate 800
    primary: "#FFFFFF",
    primaryForeground: "#020617",
    secondary: "#3B82F6", // Blue 500
    secondaryForeground: "#FFFFFF",
    border: "#1E293B", // Slate 800
    error: "#EF4444", // Red 500
    success: "#10B981", // Emerald 500
    warning: "#F59E0B", // Amber 500
    tint: "#FFFFFF",
    icon: "#94A3B8",
    tabIconDefault: "#64748B",
    tabIconSelected: "#FFFFFF",
    overlay: "rgba(2, 6, 23, 0.7)", // Slate 950 with opacity
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});

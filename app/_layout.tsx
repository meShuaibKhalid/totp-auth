import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { AppState, useColorScheme } from "react-native";
import "react-native-reanimated";

import { Colors } from "@/constants/theme";
import * as Lock from "@/src/core/security/lock";
import * as DB from "@/src/storage/db";
import LockScreen from "@/src/ui/screens/LockScreen";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    async function prepare() {
      try {
        await DB.initDB();
        const lockType = await Lock.getLockType();
        if (lockType === "none") {
          setIsLocked(false);
          Lock.setIsLocked(false);
        }
      } catch (e) {
        console.warn("DB Init Failed", e);
      } finally {
        setIsReady(true);
      }
    }
    prepare();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      // Handle Auto-Lock logic from core
      Lock.handleAppStateChange(nextAppState);

      // Update local state to reflect core state
      if (nextAppState === "active") {
        setIsLocked(Lock.getIsLocked());
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  if (!isReady) {
    return null; // Or a Splash Screen (Splash is handled by Expo natively usually)
  }

  // Override Theme with our custom colors
  const MyDarkTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      primary: Colors.dark.secondary,
      background: Colors.dark.background,
      card: Colors.dark.surface,
      text: Colors.dark.text,
      border: Colors.dark.border,
      notification: Colors.dark.error,
    },
  };

  const MyLightTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: Colors.light.secondary,
      background: Colors.light.background,
      card: Colors.light.surface,
      text: Colors.light.text,
      border: Colors.light.border,
      notification: Colors.light.error,
    },
  };

  return (
    <ThemeProvider value={colorScheme === "dark" ? MyDarkTheme : MyLightTheme}>
      {isLocked ? (
        <LockScreen
          onUnlock={() => {
            Lock.setIsLocked(false);
            setIsLocked(false);
          }}
        />
      ) : (
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="modal"
            options={{ presentation: "modal", title: "Add Account" }}
          />
        </Stack>
      )}
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
    </ThemeProvider>
  );
}

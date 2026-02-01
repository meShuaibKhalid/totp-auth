
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { useColorScheme as useDeviceColorScheme, ColorSchemeName } from "react-native";
import { getSecure, saveSecure, STORAGE_KEYS } from "../storage/secure";

export type ThemePreference = "light" | "dark" | "system";

interface ThemeContextType {
  themePreference: ThemePreference;
  setThemePreference: (pref: ThemePreference) => void;
  colorScheme: ColorSchemeName; // The actual active scheme
}

const ThemeContext = createContext<ThemeContextType>({
  themePreference: "system",
  setThemePreference: () => {},
  colorScheme: "light",
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const deviceColorScheme = useDeviceColorScheme();
  const [themePreference, setThemePreference] = useState<ThemePreference>("system");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Load preference from storage
    getSecure(STORAGE_KEYS.THEME_MODE).then((val) => {
      if (val === "light" || val === "dark" || val === "system") {
        setThemePreference(val);
      }
      setIsLoaded(true);
    });
  }, []);

  const handleSetTheme = async (pref: ThemePreference) => {
    setThemePreference(pref);
    await saveSecure(STORAGE_KEYS.THEME_MODE, pref);
  };

  // Determine effective color scheme
  const colorScheme =
    themePreference === "system"
      ? deviceColorScheme
      : themePreference;

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        setThemePreference: handleSetTheme,
        colorScheme: colorScheme ?? "light",
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);

// src/context/ThemeContext.tsx
import React, { createContext, useState, useEffect } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LightTheme, DarkTheme } from "../assets/theme.js";

export const ThemeContext = createContext({
  theme: LightTheme,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState(
    Appearance.getColorScheme() === "dark" ? DarkTheme : LightTheme,
  );

  useEffect(() => {
    (async () => {
      const stored = await AsyncStorage.getItem("appTheme");
      if (stored) setTheme(stored === "dark" ? DarkTheme : LightTheme);
    })();
  }, []);

  const toggleTheme = async () => {
    const next = theme === DarkTheme ? LightTheme : DarkTheme;
    setTheme(next);
    await AsyncStorage.setItem(
      "appTheme",
      next === DarkTheme ? "dark" : "light",
    );
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

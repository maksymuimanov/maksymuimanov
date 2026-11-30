import { createContext } from "react";

export type Theme = "light" | "dark";

export type ThemeContextValue = {
    theme: Theme;
    /** Switches theme. `origin` (viewport px) is where the reveal circle grows from. */
    toggleTheme: (origin?: { x: number; y: number }) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export const THEME_STORAGE_KEY = "mu-theme";
export const THEME_COLORS: Record<Theme, string> = { dark: "#080b09", light: "#eef2ee" };

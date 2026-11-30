import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { type Theme, THEME_COLORS, THEME_STORAGE_KEY, ThemeContext } from "@/theme/theme-context";

/** index.html resolves the theme before first paint; React simply adopts it. */
const readDocumentTheme = (): Theme =>
    document.documentElement.classList.contains("dark") ? "dark" : "light";

function applyTheme(theme: Theme) {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[theme]);
}

const readStoredTheme = (): Theme | null => {
    try {
        const value = localStorage.getItem(THEME_STORAGE_KEY);
        return value === "light" || value === "dark" ? value : null;
    } catch {
        return null;
    }
};

const storeTheme = (theme: Theme) => {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Private mode or storage disabled: the choice simply won't persist.
    }
};

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setTheme] = useState<Theme>(readDocumentTheme);

    // Follow the OS setting until the visitor makes an explicit choice.
    useEffect(() => {
        const query = window.matchMedia("(prefers-color-scheme: light)");
        const onChange = (event: MediaQueryListEvent) => {
            if (readStoredTheme()) return;
            const next: Theme = event.matches ? "light" : "dark";
            applyTheme(next);
            setTheme(next);
        };
        query.addEventListener("change", onChange);
        return () => query.removeEventListener("change", onChange);
    }, []);

    const toggleTheme = useCallback(
        (origin?: { x: number; y: number }) => {
            const next: Theme = theme === "dark" ? "light" : "dark";
            storeTheme(next);

            const commit = () => {
                applyTheme(next);
                flushSync(() => setTheme(next));
            };

            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (!document.startViewTransition || reduceMotion) {
                commit();
                return;
            }

            const x = origin?.x ?? window.innerWidth / 2;
            const y = origin?.y ?? 0;
            const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

            const transition = document.startViewTransition(commit);
            transition.ready
                .then(() => {
                    document.documentElement.animate(
                        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                        {
                            duration: 750,
                            easing: "cubic-bezier(0.76, 0, 0.24, 1)",
                            pseudoElement: "::view-transition-new(root)",
                        },
                    );
                })
                .catch(() => {
                    // Transition skipped (e.g. tab hidden) — the theme is already applied.
                });
        },
        [theme],
    );

    const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

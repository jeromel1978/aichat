"use client";
import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  Dispatch,
  SetStateAction,
} from "react";

type Theme = undefined | "dark" | "light";

const LSTheme = "Theme";

type ThemeContext = {
  Theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
  ToggleTheme: () => void;
};
type ThemeContextProviderProps = {
  children: ReactNode;
};

export const ThemeContext = createContext<ThemeContext | null>(null);

export const ThemeContextProvider = ({
  children,
}: ThemeContextProviderProps) => {
  const [Theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return undefined;

    const storedTheme = localStorage.getItem(LSTheme) as Theme | null;
    if (storedTheme === "dark" || storedTheme === "light") {
      return storedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const body = document.body;

    if (Theme === "dark") {
      body.classList.add("dark");
      body.classList.remove("light");
    } else if (Theme === "light") {
      body.classList.add("light");
      body.classList.remove("dark");
    }

    if (Theme) {
      localStorage.setItem(LSTheme, Theme);
    }
  }, [Theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      const storedTheme = localStorage.getItem(LSTheme);
      if (storedTheme !== "dark" && storedTheme !== "light") {
        setTheme(event.matches ? "dark" : "light");
      }
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const ToggleTheme = () => {
    if (Theme === "dark") {
      setTheme("light");
    } else {
      setTheme("dark");
    }
  };

  return (
    <ThemeContext.Provider value={{ Theme, setTheme, ToggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContextProvider;

export const useThemeContext = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error(
      "useThemeContext must be used within a ThemeContextProvider",
    );
  }
  return context;
};

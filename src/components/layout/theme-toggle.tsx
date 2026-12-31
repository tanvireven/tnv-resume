"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  function cycleTheme() {
    if (theme === "light") {
      setTheme("dark");
    } else if (theme === "dark") {
      setTheme("system");
    } else {
      setTheme("light");
    }
  }

  const label = !mounted
    ? "Toggle color theme"
    : theme === "light"
      ? "Switch to dark theme (currently Light)"
      : theme === "dark"
        ? "Switch to system theme (currently Dark)"
        : "Switch to light theme (currently System)";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
    >
      {!mounted ? (
        <Sun className="h-4 w-4 opacity-0" aria-hidden="true" />
      ) : theme === "light" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : theme === "dark" ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Laptop className="h-4 w-4" aria-hidden="true" />
      )}
    </Button>
  );
}
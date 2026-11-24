"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import {
  applyTheme,
  readPreference,
  storePreference,
  subscribeToPreference,
  watchSystemTheme,
  type ThemePreference,
} from "./theme";

const OPTIONS: { value: ThemePreference; label: string; Icon: typeof Sun }[] = [
  { value: "system", label: "System theme", Icon: Monitor },
  { value: "light", label: "Light theme", Icon: Sun },
  { value: "dark", label: "Dark theme", Icon: Moon },
];

export function ThemeToggle() {
  const preference = useSyncExternalStore(subscribeToPreference, readPreference, () => "system" as const);

  useEffect(() => {
    applyTheme(preference);
    if (preference !== "system") return;
    return watchSystemTheme(() => applyTheme("system"));
  }, [preference]);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      data-testid="theme-toggle"
      className="inline-flex items-center gap-0.5 rounded-full border border-border p-0.5"
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={preference === value}
          aria-label={label}
          title={label}
          data-testid={`theme-option-${value}`}
          onClick={() => storePreference(value)}
          className="grid size-7 place-items-center rounded-full text-muted transition-colors hover:text-text aria-checked:bg-surface aria-checked:text-text focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Icon aria-hidden className="size-3.5" strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}

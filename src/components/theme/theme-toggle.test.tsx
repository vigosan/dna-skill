import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "./theme";
import { ThemeToggle } from "./theme-toggle";

let systemPrefersDark = true;
const listeners = new Set<() => void>();

function setSystemPreference(dark: boolean) {
  systemPrefersDark = dark;
  listeners.forEach((listener) => listener());
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  listeners.clear();
  systemPrefersDark = true;
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("dark") ? systemPrefersDark : !systemPrefersDark;
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
});

describe("ThemeToggle", () => {
  it("follows the operating system by default so first-time visitors get the theme they expect", () => {
    systemPrefersDark = false;
    render(<ThemeToggle />);
    expect(screen.getByTestId("theme-option-system")).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("applies and remembers an explicit choice so it survives the next visit", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByTestId("theme-option-light"));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("restores a stored choice on load", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    render(<ThemeToggle />);
    expect(screen.getByTestId("theme-option-light")).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("tracks live OS changes while on system so the page never fights the user's setting", () => {
    render(<ThemeToggle />);
    expect(document.documentElement.dataset.theme).toBe("dark");
    act(() => setSystemPreference(false));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("ignores OS changes after an explicit choice", async () => {
    render(<ThemeToggle />);
    await userEvent.click(screen.getByTestId("theme-option-dark"));
    act(() => setSystemPreference(false));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

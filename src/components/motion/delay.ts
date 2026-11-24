import type { CSSProperties } from "react";

export function delay(ms: number): CSSProperties {
  return { "--enter-delay": `${ms}ms` } as CSSProperties;
}

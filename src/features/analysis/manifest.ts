const DEPENDENCY_FIELDS = ["dependencies", "devDependencies", "peerDependencies"] as const;
const IGNORED_SEGMENT = /(^|\/)(node_modules|Pods|vendor|dist|build|out|\.next|\.expo|coverage|DerivedData)\//;

export function dependencyNames(text: string): string[] | null {
  try {
    const manifest = JSON.parse(text);
    return DEPENDENCY_FIELDS.flatMap((field) => Object.keys(manifest?.[field] ?? {}));
  } catch {
    return null;
  }
}

export function isReadablePath(path: string) {
  return !IGNORED_SEGMENT.test(path);
}

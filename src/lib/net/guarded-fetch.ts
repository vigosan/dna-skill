export interface AuditEntry {
  method: string;
  host: string;
  path: string;
  bytesOut: number;
}

interface Options {
  fetch?: typeof fetch;
  audit?: (entry: AuditEntry) => void;
}

const ALLOWED: { host: string; methods: string[]; path?: RegExp }[] = [
  { host: "api.github.com", methods: ["GET"] },
  { host: "raw.githubusercontent.com", methods: ["GET"] },
  { host: "github.com", methods: ["GET"], path: /^\/[A-Za-z0-9-]+\.keys$/ },
  { host: "api.anthropic.com", methods: ["POST"], path: /^\/v1\/messages$/ },
];

export function guardedFetch({ fetch: request = fetch, audit }: Options = {}): typeof fetch {
  return async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input));
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
    const allowed = ALLOWED.some(
      (rule) => url.protocol === "https:" && url.hostname === rule.host && rule.methods.includes(method) && (!rule.path || rule.path.test(url.pathname)),
    );
    if (!allowed) throw new Error(`dna: ${method} ${url.hostname}${url.pathname} is not allowed`);
    const body = init?.body;
    audit?.({ method, host: url.hostname, path: url.pathname, bytesOut: typeof body === "string" ? new TextEncoder().encode(body).length : 0 });
    return request(input, init);
  };
}

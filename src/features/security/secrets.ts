const REDACTED = "[redacted]";

const TOKENS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bgh[pousr]_[A-Za-z0-9]{36,}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{40,}\b/g,
  /\b[sr]k_(live|test)_[A-Za-z0-9]{20,}\b/g,
  /\bsk-ant-[A-Za-z0-9_-]{20,}/g,
  /\bsk-(proj-)?[A-Za-z0-9_-]{20,}/g,
];

const ENV_LINE = /^([ \t]*[A-Z][A-Z0-9_]*(SECRET|TOKEN|PASSWORD|PASSWD|API_KEY|PRIVATE_KEY)[A-Z0-9_]*[ \t]*[=:][ \t]*['"]?)([^\s'"]{8,})/gm;

export function redactSecrets(input: string) {
  let redactions = 0;
  let text = input;
  for (const pattern of TOKENS) {
    text = text.replace(pattern, () => {
      redactions++;
      return REDACTED;
    });
  }
  text = text.replace(ENV_LINE, (_, prefix: string, _name: string, value: string) => {
    if (value === REDACTED) return `${prefix}${value}`;
    redactions++;
    return `${prefix}${REDACTED}`;
  });
  return { text, redactions };
}

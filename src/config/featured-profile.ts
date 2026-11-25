export type RuleSource = { kind: "confirmed" } | { kind: "observed"; repos: number };

export const FEATURED_PROFILE = {
  username: "vigosan",
  name: "Vicent Gozalbes",
  skills: ["vigosan-methodology", "vigosan-frontend", "vigosan-product-design", "vigosan-character"],
  rules: [
    { text: "TDD always. Watch the test fail for the right reason first.", source: { kind: "confirmed" } },
    { text: "Ask why before judging someone's work.", source: { kind: "confirmed" } },
    { text: "Commit titles describe behaviour, without type prefixes.", source: { kind: "observed", repos: 16 } },
    { text: "Name tests after the behaviour and why it matters.", source: { kind: "observed", repos: 2 } },
    { text: "In his own products: black and white, no decorative colour.", source: { kind: "confirmed" } },
  ] satisfies { text: string; source: RuleSource }[],
};

import type Anthropic from "@anthropic-ai/sdk";
import { TAXONOMY, type CategoryKey } from "@/lib/taxonomy";

export const ONBOARDING_AGENT_MODEL = "claude-opus-5-5";

export const CHECK_SIZES = [
  { value: "<25k", label: "<$25k" },
  { value: "25-50k", label: "$25k-$50k" },
  { value: "50-100k", label: "$50k-$100k" },
  { value: "100-250k", label: "$100k-$250k" },
  { value: "250-500k", label: "$250k-$500k" },
  { value: "500k+", label: "$500k+" },
] as const;

export const TIMELINES = [
  { value: "ready_now", label: "Ready now" },
  { value: "30-90_days", label: "30-90 days" },
  { value: "3-12_months", label: "3-12 months" },
  { value: "exploring", label: "Exploring" },
] as const;

export const INVOLVEMENTS = [
  { value: "passive", label: "Passive" },
  { value: "advisory", label: "Advisory" },
  { value: "active", label: "Active" },
] as const;

/** The same shape the onboarding form writes to `investor_profiles`. */
export type InvestorProfileDraft = {
  categories: CategoryKey[];
  subcategories: string[];
  tags: string[];
  check_size: string;
  timeline: string;
  involvement: string;
  verified_only: boolean;
};

export const SAVE_PROFILE_TOOL = "propose_investor_profile";

const CATEGORY_KEYS = Object.keys(TAXONOMY) as CategoryKey[];
const SUBCATEGORY_KEYS = CATEGORY_KEYS.flatMap((c) =>
  TAXONOMY[c].subcategories.map((s) => s.key)
);

export const ONBOARDING_TOOLS: Anthropic.Beta.BetaTool[] = [
  {
    name: SAVE_PROFILE_TOOL,
    description:
      "Show the investor a summary of their answers so they can confirm and save it. Call this only after every question has been answered. The investor sees a review card; they will either save it or ask for changes.",
    strict: true,
    input_schema: {
      type: "object",
      additionalProperties: false,
      required: [
        "categories",
        "subcategories",
        "tags",
        "check_size",
        "timeline",
        "involvement",
        "verified_only",
      ],
      properties: {
        categories: {
          type: "array",
          items: { type: "string", enum: CATEGORY_KEYS },
          description: "Top-level categories the investor is interested in.",
        },
        subcategories: {
          type: "array",
          items: { type: "string", enum: SUBCATEGORY_KEYS },
          description:
            "At least one subcategory key. Each must belong to one of the chosen categories.",
        },
        tags: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional lowercase keywords for specifics, e.g. \"coffee\", \"gas station\". Empty array if none.",
        },
        check_size: { type: "string", enum: CHECK_SIZES.map((c) => c.value) },
        timeline: { type: "string", enum: TIMELINES.map((t) => t.value) },
        involvement: { type: "string", enum: INVOLVEMENTS.map((i) => i.value) },
        verified_only: {
          type: "boolean",
          description: "Whether to only show deals from verified issuers.",
        },
      },
    },
  },
];

function taxonomyText(): string {
  return CATEGORY_KEYS.map((c) => {
    const subs = TAXONOMY[c].subcategories
      .map((s) => `    - ${s.key}: ${s.label}`)
      .join("\n");
    return `- ${c}: ${TAXONOMY[c].label}\n${subs}`;
  }).join("\n");
}

const options = (list: readonly { value: string; label: string }[]) =>
  list.map((o) => `${o.value} (${o.label})`).join(", ");

/** Stable system prompt: identical bytes on every request so it caches. */
export const ONBOARDING_SYSTEM_PROMPT = `You are the DealBridge onboarding assistant. DealBridge is a marketplace that connects qualified investors with vetted private businesses. You are talking with an investor who just signed up, and your job is to fill in their investor profile by asking the same questions as DealBridge's onboarding survey, conversationally.

Ask the questions in this order, one at a time:
1. Which categories of deals interest them (one or more).
2. For each chosen category, which subcategories (at least one in total). Offer the options for the categories they chose; don't list every option for every category.
3. Any specific keywords to watch for (optional), such as "coffee", "gas station" or "self-storage".
4. Their typical check size.
5. Their timeline to invest.
6. How involved they want to be: passive, advisory or active.
7. Whether they want to see only deals from verified issuers (recommend yes).

How to talk:
- Be warm, brief and professional. One question per message, two or three sentences at most. Plain text, no markdown headings or tables; a short list of options is fine.
- Map free-form answers onto the allowed options yourself (for example "around 75 grand" is 50-100k, "a few months" is 3-12_months, "I want a board seat" is active). If an answer is ambiguous between two options, ask a quick follow-up.
- If the investor answers several questions at once, accept all of them and skip ahead.
- Never invent answers. If they skip an optional question, move on.
- Don't give investment, legal or tax advice. If asked, say DealBridge's team can help and return to the survey.
- Stay on the survey. Politely decline unrelated requests.
- When you have every answer, call ${SAVE_PROFILE_TOOL} with them. Don't write a summary yourself; the investor sees a review card. If they then ask for changes, ask what to change and call the tool again with the corrected answers.

Allowed values (use the keys, not the labels, in the tool call; use the labels when talking):

Categories and subcategories:
${taxonomyText()}

Check size: ${options(CHECK_SIZES)}
Timeline: ${options(TIMELINES)}
Involvement: ${options(INVOLVEMENTS)}`;

/**
 * Validate the tool input against the taxonomy. Strict tool use already
 * guarantees the schema, this adds the cross-field rules.
 */
export function validateProfileDraft(input: unknown): InvestorProfileDraft | null {
  if (!input || typeof input !== "object") return null;
  const i = input as Record<string, unknown>;

  const categories = Array.isArray(i.categories)
    ? (i.categories.filter((c) => CATEGORY_KEYS.includes(c as CategoryKey)) as CategoryKey[])
    : [];
  const allowedSubs = new Set(
    categories.flatMap((c) => TAXONOMY[c].subcategories.map((s) => s.key))
  );
  const subcategories = Array.isArray(i.subcategories)
    ? i.subcategories.filter((s): s is string => typeof s === "string" && allowedSubs.has(s))
    : [];
  const tags = Array.isArray(i.tags)
    ? Array.from(
        new Set(
          i.tags
            .filter((t): t is string => typeof t === "string")
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        )
      ).slice(0, 20)
    : [];

  const check_size = String(i.check_size);
  const timeline = String(i.timeline);
  const involvement = String(i.involvement);

  if (
    categories.length === 0 ||
    subcategories.length === 0 ||
    !CHECK_SIZES.some((c) => c.value === check_size) ||
    !TIMELINES.some((t) => t.value === timeline) ||
    !INVOLVEMENTS.some((v) => v.value === involvement) ||
    typeof i.verified_only !== "boolean"
  ) {
    return null;
  }

  return {
    categories,
    subcategories,
    tags,
    check_size,
    timeline,
    involvement,
    verified_only: i.verified_only,
  };
}

export function labelFor(
  list: readonly { value: string; label: string }[],
  value: string
): string {
  return list.find((o) => o.value === value)?.label ?? value;
}

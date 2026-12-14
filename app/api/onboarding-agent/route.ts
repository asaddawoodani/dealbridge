import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@/lib/supabase/server";
import {
  ONBOARDING_AGENT_MODEL,
  ONBOARDING_SYSTEM_PROMPT,
  ONBOARDING_TOOLS,
  SAVE_PROFILE_TOOL,
  validateProfileDraft,
  type InvestorProfileDraft,
} from "@/lib/onboarding-agent";

type MessageParam = Anthropic.Beta.BetaMessageParam;

const MAX_MESSAGES = 80;
const MAX_PAYLOAD_CHARS = 400_000;
const MAX_TOOL_RETRIES = 2;

let client: Anthropic | null = null;
function getClient() {
  // Reads ANTHROPIC_API_KEY from the environment.
  client ??= new Anthropic();
  return client;
}

function isValidHistory(messages: unknown): messages is MessageParam[] {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    return false;
  }
  if (JSON.stringify(messages).length > MAX_PAYLOAD_CHARS) return false;
  return messages.every(
    (m) =>
      m &&
      typeof m === "object" &&
      (m.role === "user" || m.role === "assistant") &&
      (typeof m.content === "string" || Array.isArray(m.content))
  ) && messages[0].role === "user";
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "The AI assistant isn't configured yet. Please use the form instead." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const history = body?.messages;
  if (!isValidHistory(history)) {
    return NextResponse.json({ error: "Invalid conversation." }, { status: 400 });
  }

  // Give the agent the investor's current answers, if they have a profile.
  const { data: existing } = await supabase
    .from("investor_profiles")
    .select("categories, subcategories, tags, check_size, timeline, involvement, verified_only")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const system: Anthropic.Beta.BetaTextBlockParam[] = [
    { type: "text", text: ONBOARDING_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } },
  ];
  if (existing) {
    system.push({
      type: "text",
      text: `This investor already has a profile and is updating it. Their current answers are below. Mention that you'll walk through them and they can keep or change each one.\n${JSON.stringify(existing)}`,
    });
  }

  const messages: MessageParam[] = [...history];
  const added: MessageParam[] = [];

  try {
    for (let attempt = 0; attempt <= MAX_TOOL_RETRIES; attempt++) {
      const response = await getClient().beta.messages.create({
        model: ONBOARDING_AGENT_MODEL,
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system,
        tools: ONBOARDING_TOOLS,
        messages,
      });

      if (response.stop_reason === "refusal") {
        return NextResponse.json({
          added,
          reply:
            "Sorry, I can't help with that. Let's get back to your investor profile, or you can use the form instead.",
          profile: null,
          retryable: false,
        });
      }

      const assistant: MessageParam = { role: "assistant", content: response.content };
      messages.push(assistant);
      added.push(assistant);

      const reply = response.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();

      const toolUse = response.content.find(
        (b): b is Anthropic.Beta.BetaToolUseBlock =>
          b.type === "tool_use" && b.name === SAVE_PROFILE_TOOL
      );

      if (!toolUse) {
        return NextResponse.json({ added, reply, profile: null });
      }

      const profile: InvestorProfileDraft | null = validateProfileDraft(toolUse.input);
      if (profile) {
        // The client answers this tool call when the investor saves or asks for changes.
        return NextResponse.json({ added, reply, profile, toolUseId: toolUse.id });
      }

      const retry: MessageParam = {
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: toolUse.id,
            is_error: true,
            content:
              "Invalid answers: choose at least one category and at least one subcategory that belongs to a chosen category, and use only the allowed values. Fix it, or ask the investor if something is missing.",
          },
        ],
      };
      messages.push(retry);
      added.push(retry);
    }

    return NextResponse.json(
      { error: "The assistant couldn't finish your profile. Please try again or use the form." },
      { status: 502 }
    );
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json(
        { error: "The assistant is busy right now. Please try again in a moment." },
        { status: 429 }
      );
    }
    if (error instanceof Anthropic.APIError) {
      console.error("onboarding-agent API error", error.status, error.message);
    } else {
      console.error("onboarding-agent error", error);
    }
    return NextResponse.json(
      { error: "Something went wrong with the assistant. Please try again or use the form." },
      { status: 500 }
    );
  }
}

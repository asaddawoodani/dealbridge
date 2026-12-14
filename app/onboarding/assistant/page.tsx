"use client";

import { useEffect, useRef, useState } from "react";
import type Anthropic from "@anthropic-ai/sdk";
import { ArrowUp, Check, PencilLine, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { categoryLabel, subcategoryLabel } from "@/lib/taxonomy";
import {
  CHECK_SIZES,
  INVOLVEMENTS,
  TIMELINES,
  labelFor,
  type InvestorProfileDraft,
} from "@/lib/onboarding-agent";

type MessageParam = Anthropic.Beta.BetaMessageParam;
type Bubble = { role: "user" | "assistant"; text: string };

const OPENER = "Hi, I'm ready to set up my investor profile.";

export default function OnboardingAssistantPage() {
  const supabase = createClient();

  const [history, setHistory] = useState<MessageParam[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proposal, setProposal] = useState<{ profile: InvestorProfileDraft; toolUseId: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const started = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles, thinking, proposal]);

  const send = async (next: MessageParam[], shown: Bubble | null, onFail?: () => void) => {
    setError(null);
    setThinking(true);
    if (shown) setBubbles((b) => [...b, shown]);

    try {
      const res = await fetch("/api/onboarding-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Something went wrong.");

      setHistory([...next, ...(data.added as MessageParam[])]);
      if (data.reply) setBubbles((b) => [...b, { role: "assistant", text: data.reply }]);
      if (data.profile && data.toolUseId) {
        setProposal({ profile: data.profile, toolUseId: data.toolUseId });
      }
    } catch (e) {
      // Keep the last good history so the investor can retry the same message.
      setError(e instanceof Error ? e.message : "Something went wrong.");
      if (shown) {
        setBubbles((b) => b.slice(0, -1));
        setInput(shown.text);
      }
      onFail?.();
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  };

  // Kick off the conversation once.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    send([{ role: "user", content: OPENER }], null);
  }, []);

  const submit = () => {
    const text = input.trim();
    if (!text || thinking) return;
    setInput("");

    let content: MessageParam["content"] = text;
    const pending = proposal;
    if (pending) {
      // The agent proposed a profile; tell it the investor wants changes instead.
      content = [
        {
          type: "tool_result",
          tool_use_id: pending.toolUseId,
          content: "The investor did not save yet and wants to change something.",
        },
        { type: "text", text },
      ];
      setProposal(null);
    }
    send([...history, { role: "user", content }], { role: "user", text }, () => setProposal(pending));
  };

  const save = async () => {
    if (!proposal) return;
    setSaving(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Your session expired. Please log in again.");
      setSaving(false);
      return;
    }

    const { data: existing } = await supabase
      .from("investor_profiles")
      .select("id")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const payload = { ...proposal.profile, user_id: user.id };
    const { error: saveError } = existing
      ? await supabase.from("investor_profiles").update(payload).eq("id", existing.id)
      : await supabase.from("investor_profiles").insert(payload);

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }
    window.location.href = "/dashboard";
  };

  const p = proposal?.profile;

  return (
    <div className="px-6 py-10">
      <div className="mx-auto max-w-3xl flex flex-col min-h-[calc(100vh-12rem)]">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <span className="eyebrow inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> AI assistant
            </span>
            <h1 className="text-3xl font-bold mt-3">Investor Onboarding</h1>
            <p className="text-[var(--text-secondary)] mt-2">
              Answer a few questions in your own words and we&apos;ll set up your deal preferences.
            </p>
          </div>
          <a
            href="/onboarding"
            className="shrink-0 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] underline underline-offset-4 mt-1"
          >
            Use the form instead
          </a>
        </div>

        <div className="surface-card flex-1 rounded-2xl p-5 sm:p-6 space-y-4">
          {bubbles.map((b, i) => (
            <div key={i} className={b.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={[
                  "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[15px] leading-relaxed",
                  b.role === "user"
                    ? "bg-teal-500/10 border border-teal-500/20 text-[var(--text-primary)]"
                    : "bg-[var(--bg-input)] border border-[var(--border)] text-[var(--text-primary)]",
                ].join(" ")}
              >
                {b.text}
              </div>
            </div>
          ))}

          {thinking && (
            <div className="flex justify-start" aria-live="polite">
              <div className="rounded-2xl px-4 py-3 bg-[var(--bg-input)] border border-[var(--border)] flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce [animation-delay:-0.3s]" />
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce [animation-delay:-0.15s]" />
                <span className="h-2 w-2 rounded-full bg-teal-400 animate-bounce" />
              </div>
            </div>
          )}

          {p && (
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/5 p-5">
              <h2 className="text-lg font-semibold mb-4">Review your profile</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div className="sm:col-span-2">
                  <dt className="text-[var(--text-muted)]">Interests</dt>
                  <dd className="mt-1 flex flex-wrap gap-1.5">
                    {p.categories.map((c) => (
                      <span key={c} className="rounded-full bg-teal-500/10 border border-teal-500/20 px-2.5 py-0.5 text-teal-400">
                        {categoryLabel(c)}
                      </span>
                    ))}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[var(--text-muted)]">Specifically</dt>
                  <dd className="mt-1">{p.subcategories.map(subcategoryLabel).join(", ")}</dd>
                </div>
                {p.tags.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-[var(--text-muted)]">Keywords</dt>
                    <dd className="mt-1">{p.tags.join(", ")}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-[var(--text-muted)]">Typical check size</dt>
                  <dd className="mt-1">{labelFor(CHECK_SIZES, p.check_size)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Timeline</dt>
                  <dd className="mt-1">{labelFor(TIMELINES, p.timeline)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Involvement</dt>
                  <dd className="mt-1">{labelFor(INVOLVEMENTS, p.involvement)}</dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Verified issuers only</dt>
                  <dd className="mt-1">{p.verified_only ? "Yes" : "No"}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" onClick={save} disabled={saving} className="btn-primary disabled:opacity-60">
                  <Check className="h-4 w-4" />
                  {saving ? "Saving..." : "Save and continue"}
                </button>
                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="btn-secondary"
                >
                  <PencilLine className="h-4 w-4" />
                  Make changes
                </button>
              </div>
              <p className="mt-3 text-xs text-[var(--text-muted)]">
                Want to change something? Just type it below.
              </p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

        <form
          className="mt-4 flex items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={proposal ? "Tell me what to change..." : "Type your answer..."}
            maxLength={2000}
            className="flex-1 resize-none rounded-xl bg-[var(--bg-input)] border border-[var(--border)] px-4 py-3 outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500/20 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            disabled={!input.trim() || thinking}
            aria-label="Send"
            className="btn-primary h-[50px] w-[50px] !p-0 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ArrowUp className="h-5 w-5" />
          </button>
        </form>
        <p className="mt-2 text-xs text-[var(--text-muted)]">
          AI can make mistakes. You&apos;ll review your answers before anything is saved.
        </p>
      </div>
    </div>
  );
}

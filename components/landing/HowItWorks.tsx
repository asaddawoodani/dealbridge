"use client";

import { useState } from "react";
import { Check } from "lucide-react";

const STEPS = [
  {
    title: "Create your profile",
    description:
      "Tell us your sectors, check size, timeline and involvement level. It takes under five minutes.",
    columns: [
      { label: "Capture", items: ["Investment preferences saved", "Check size and timeline set", "Sectors selected"] },
      { label: "Verify", items: ["Identity checked", "KYC submitted", "Accreditation reviewed"] },
      { label: "Output", items: ["Profile ready for matching"] },
    ],
  },
  {
    title: "Get matched",
    description:
      "Every deal is scored against your profile, and the best fits land on your dashboard.",
    columns: [
      { label: "Match", items: ["Deals scored against your profile", "Sector and size filters applied", "Operators verified"] },
      { label: "Review", items: ["Pitch decks and financials attached", "Funding progress shown"] },
      { label: "Output", items: ["Ranked shortlist on your dashboard", "New-match email alerts"] },
    ],
  },
  {
    title: "Connect and invest",
    description:
      "Request introductions, message operators directly and commit funds, all inside DealBridge.",
    columns: [
      { label: "Connect", items: ["Introduction requested", "Identity revealed when you accept", "Private messaging opened"] },
      { label: "Commit", items: ["Commitment recorded", "Funds held in escrow via Stripe"] },
      { label: "Output", items: ["Position added to your portfolio"] },
    ],
  },
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const step = STEPS[active];

  return (
    <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-6 items-start">
      <div className="flex flex-col gap-3">
        {STEPS.map((s, i) => {
          const isActive = i === active;
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={isActive}
              className={[
                "text-left surface-card p-5 transition-all",
                isActive ? "border-[var(--border-accent)]" : "opacity-70 hover:opacity-100",
              ].join(" ")}
            >
              <span className="eyebrow">Step {String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-lg font-medium mt-1">{s.title}</h3>
              {isActive && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {s.description}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div className="surface-card p-6 md:p-8">
        <div className="flex items-center gap-4 mb-6">
          <span className="icon-tile text-lg font-semibold">{active + 1}</span>
          <div>
            <div className="eyebrow">Step {String(active + 1).padStart(2, "0")}</div>
            <div className="text-xl font-medium tracking-tight">{step.title}</div>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {step.columns.map((col) => (
            <div
              key={col.label}
              className="rounded-xl border border-[var(--border-subtle)] p-4"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-3">
                {col.label}
              </div>
              <ul className="flex flex-col gap-2.5">
                {col.items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-[var(--text-secondary)]">
                    <Check className="h-4 w-4 mt-0.5 shrink-0 text-tint" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import Link from "next/link";
import {
  ShieldCheck,
  FileCheck,
  Lock,
  MessageSquare,
  Target,
  LineChart,
  ArrowRight,
} from "lucide-react";
import FadeIn from "@/components/landing/FadeIn";
import ValuePropTabs from "@/components/landing/ValuePropTabs";
import HowItWorks from "@/components/landing/HowItWorks";
import WaveField from "@/components/landing/WaveField";

const PRINCIPLES = [
  { icon: ShieldCheck, label: "Verified Operators", desc: "Every business passes identity checks and deal review before it is listed." },
  { icon: FileCheck, label: "KYC Compliance", desc: "Investors complete full verification, so every counterparty is known." },
  { icon: Lock, label: "Escrow Protection", desc: "Committed funds are held securely via Stripe until the deal closes." },
  { icon: MessageSquare, label: "Private Messaging", desc: "Talk to operators directly, and stay anonymous until you accept an intro." },
  { icon: Target, label: "Smart Matching", desc: "Deals are scored against your preferences, not dumped in a feed." },
  { icon: LineChart, label: "Portfolio Tracking", desc: "Commitments, funding progress and documents live in one place." },
];

function Divider() {
  return (
    <div className="max-w-6xl mx-auto px-6">
      <div className="hairline" />
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  tint,
  sub,
}: {
  eyebrow: string;
  title: string;
  tint?: string;
  sub: string;
}) {
  return (
    <FadeIn>
      <div className="text-center max-w-2xl mx-auto mb-14">
        <div className="eyebrow mb-4">{eyebrow}</div>
        <h2 className="text-3xl md:text-5xl font-medium leading-[1.1] mb-5">
          {title} {tint && <span className="text-tint">{tint}</span>}
        </h2>
        <p className="text-lg text-[var(--text-secondary)]">{sub}</p>
      </div>
    </FadeIn>
  );
}

export default function Home() {
  return (
    <div className="text-[var(--text-primary)]">
      {/* ─── HERO ─── */}
      <section className="relative overflow-hidden">
        <WaveField />
        <div className="relative max-w-4xl mx-auto text-center px-6 pt-24 pb-20 md:pt-36 md:pb-28">
          <FadeIn>
            <p className="eyebrow mb-6">
              DealBridge · Private deal flow for qualified investors
            </p>
          </FadeIn>

          <FadeIn delay={150}>
            <h1 className="text-4xl md:text-6xl lg:text-[64px] font-bold leading-[1.04] tracking-[-0.035em] mb-6">
              Access private deals.
              <br />
              <span className="text-tint">Matched to you.</span>
            </h1>
          </FadeIn>

          <FadeIn delay={300}>
            <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed text-[var(--text-secondary)]">
              DealBridge connects qualified investors with vetted private
              businesses. Smart matching, verified operators, and
              escrow-protected payments, all in one platform.
            </p>
          </FadeIn>

          <FadeIn delay={450}>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/auth/signup?role=investor" className="btn-primary">
                Join as Investor <ArrowRight className="arrow h-4 w-4" />
              </Link>
              <Link href="/auth/signup?role=operator" className="btn-secondary">
                List Your Deal
              </Link>
            </div>
          </FadeIn>

          <FadeIn delay={600}>
            <div className="mt-16 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-[var(--text-muted)]">
              SCROLL
              <span className="h-8 w-px bg-gradient-to-b from-[var(--accent-tint)] to-transparent" />
            </div>
          </FadeIn>
        </div>
      </section>

      <Divider />

      {/* ─── VALUE PROPS ─── */}
      <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
        <SectionHeader
          eyebrow="Two-sided"
          title="Built for"
          tint="both sides."
          sub="Whether you're investing or raising, DealBridge works for you."
        />
        <FadeIn delay={100}>
          <ValuePropTabs />
        </FadeIn>
      </section>

      <Divider />

      {/* ─── PRINCIPLES / TRUST ─── */}
      <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
        <SectionHeader
          eyebrow="Principles"
          title="Invest with"
          tint="confidence."
          sub="Security and transparency at every step of the deal."
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PRINCIPLES.map((item, i) => (
            <FadeIn key={item.label} delay={i * 80}>
              <div className="surface-card h-full p-6 transition-all">
                <span className="icon-tile mb-5">
                  <item.icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <h3 className="text-xl font-medium mb-2">{item.label}</h3>
                <p className="text-[var(--text-secondary)] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      <Divider />

      {/* ─── HOW IT WORKS ─── */}
      <section className="max-w-6xl mx-auto px-6 py-24 md:py-32">
        <SectionHeader
          eyebrow="How it works"
          title="Profile to portfolio,"
          tint="in three steps."
          sub="Matching, introductions and commitments run on the same record, so nothing gets lost between steps."
        />
        <FadeIn delay={100}>
          <HowItWorks />
        </FadeIn>
      </section>

      <Divider />

      {/* ─── FINAL CTA ─── */}
      <section className="relative overflow-hidden">
        <WaveField className="opacity-60" />
        <div className="relative max-w-3xl mx-auto text-center px-6 py-24 md:py-32">
          <FadeIn>
            <h2 className="text-3xl md:text-5xl font-medium leading-[1.1] mb-6">
              Ready to find your next
              <br />
              <span className="text-tint">investment?</span>
            </h2>
            <p className="text-lg mb-10 text-[var(--text-secondary)]">
              Join DealBridge today and get access to vetted private deals
              matched to your investment preferences.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/auth/signup" className="btn-primary">
                Get Started <ArrowRight className="arrow h-4 w-4" />
              </Link>
              <Link href="/deals" className="btn-secondary">
                Browse Deals
              </Link>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}

import Link from "next/link";
import Image from "next/image";

const COLUMNS = [
  {
    heading: "Platform",
    links: [
      { href: "/deals", label: "Browse Deals" },
      { href: "/auth/signup?role=investor", label: "For Investors" },
      { href: "/auth/signup?role=operator", label: "For Operators" },
    ],
  },
  {
    heading: "Account",
    links: [
      { href: "/auth/login", label: "Sign in" },
      { href: "/auth/signup", label: "Get Started" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/disclaimer", label: "Disclaimer" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border-subtle)] mt-auto">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl border border-[var(--border-accent)] bg-teal-500/10 flex items-center justify-center">
                <Image src="/logo.svg" alt="DealBridge" width={18} height={18} />
              </div>
              <span className="font-bold tracking-tight">
                Deal<span className="text-tint font-medium">Bridge</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-[var(--text-muted)] leading-relaxed">
              Private deal flow connecting qualified investors with vetted
              private businesses.
            </p>
            <p className="mt-6 text-xs text-[var(--text-muted)]">
              &copy; {new Date().getFullYear()} DealBridge. All rights reserved.
            </p>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="text-sm font-medium mb-4">{col.heading}</h4>
              <ul className="flex flex-col gap-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}

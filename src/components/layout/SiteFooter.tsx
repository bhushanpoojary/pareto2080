import Link from "next/link";
import { Mail } from "lucide-react";
import { site } from "@/data/site";
import { Container } from "@/components/ui/Container";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { Logo } from "./Logo";

const learn = [
  { label: "Books", href: "/books/" },
  { label: "Categories", href: "/categories/" },
  { label: "Learning Paths", href: "/learning-paths/" },
  { label: "Free Resources", href: "/free-resources/" },
  { label: "Assessments", href: "/assessments/" },
  { label: "Search", href: "/search/" },
];
const company = [
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Privacy", href: "/privacy/" },
  { label: "Verify a certificate", href: "/verify/" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <Container className="py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo className="h-9 w-auto" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              Focused technology books, prerequisite-aware learning paths and hands-on labs. The 80/20 principle is our
              prioritisation philosophy, not a guarantee of learning outcomes.
            </p>
            <a
              href={`mailto:${site.contact.email}`}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline"
            >
              <Mail aria-hidden className="h-4 w-4" />
              {site.contact.email}
            </a>
          </div>
          <nav aria-label="Learn">
            <h2 className="text-sm font-semibold !text-navy">Learn</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {learn.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-muted hover:text-brand-700 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Company">
            <h2 className="text-sm font-semibold !text-navy">Pareto2080</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {company.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-ink-muted hover:text-brand-700 hover:underline">
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <CookieSettingsButton className="text-ink-muted hover:text-brand-700 hover:underline" />
              </li>
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-sm text-ink-soft sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {site.founder.name}. All rights reserved.
          </p>
          <p>{site.tagline}</p>
        </div>
      </Container>
    </footer>
  );
}

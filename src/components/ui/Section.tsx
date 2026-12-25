import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Container } from "./Container";

export function Section({
  children,
  className,
  tone = "white",
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  tone?: "white" | "surface" | "navy";
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "py-16 sm:py-20",
        tone === "surface" && "bg-surface",
        tone === "navy" && "bg-navy text-white",
        className,
      )}
    >
      <Container>{children}</Container>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  id,
  children,
  align = "left",
  onDark,
}: {
  eyebrow?: string;
  title: string;
  id?: string;
  children?: ReactNode;
  align?: "left" | "center";
  onDark?: boolean;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className={cn("eyebrow", onDark && "!text-blue-200")}>{eyebrow}</p>}
      <h2 id={id} className={cn("mt-2 text-3xl font-bold sm:text-4xl", onDark && "!text-white")}>
        {title}
      </h2>
      {children && <p className={cn("mt-4 text-lg leading-relaxed text-ink-muted", onDark && "!text-blue-100")}>{children}</p>}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  children,
  breadcrumbs,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  breadcrumbs?: ReactNode;
}) {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="py-12 sm:py-16">
        {breadcrumbs}
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">{children}</div>}
      </Container>
    </header>
  );
}

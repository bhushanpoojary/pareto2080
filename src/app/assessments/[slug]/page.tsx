import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { AssessmentRunner } from "@/components/assessment/AssessmentRunner";
import { listAssessmentInfos, getAssessmentInfo } from "@/server/assessment/catalog";
import { pageMetadata } from "@/lib/seo";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listAssessmentInfos()).map((a) => ({ slug: a.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const info = await getAssessmentInfo(slug);
  if (!info) return {};
  return pageMetadata({
    title: `Free assessment: ${info.subject.title}`,
    description: `${info.rules.questionCount} multiple-choice questions, ${info.rules.durationMinutes} minutes, ${info.rules.passMarkPercent}% to pass. Free retakes and a free certificate of achievement.`,
    path: `/assessments/${info.slug}/`,
  });
}

export default async function AssessmentPage({ params }: Props) {
  const { slug } = await params;
  const info = await getAssessmentInfo(slug);
  if (!info) notFound();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <Container className="py-10 sm:py-14">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Assessments", href: "/assessments/" },
              { label: info.subject.title },
            ]}
          />
          <p className="eyebrow">Free assessment and certificate</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold sm:text-5xl">{info.subject.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-muted">{info.description}</p>
        </Container>
      </header>
      <Container className="py-10">
        <AssessmentRunner info={{ slug: info.slug, rules: info.rules, subject: info.subject }} />
      </Container>
    </>
  );
}

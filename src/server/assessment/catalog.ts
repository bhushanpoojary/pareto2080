import "server-only";
import { rulesOf, type AssessmentDefinition, type SubjectType } from "@/domain/assessment/types";
import type { AssessmentInfo, SubjectInfo } from "@/domain/assessment/api";
import { catalogue } from "@/services/catalogue";
import { getAssessmentDefinition, listAssessmentDefinitions } from "@content/assessments";

export type { AssessmentInfo, SubjectInfo };
export async function resolveSubject(definition: AssessmentDefinition): Promise<SubjectInfo | undefined> {
  const { type, ref } = definition.subject;
  if (type === "book") {
    const book = await catalogue.getBookBySlug(ref);
    return book ? { type, title: `${book.title}: ${book.subtitle}`, href: `/books/${book.slug}/` } : undefined;
  }
  const technology = await catalogue.getTechnology(ref);
  return technology
    ? { type, title: `Learning path: ${technology.name}`, href: `/learning-paths/${technology.id}/` }
    : undefined;
}

async function toInfo(definition: AssessmentDefinition): Promise<AssessmentInfo | undefined> {
  const subject = await resolveSubject(definition);
  if (!subject) return undefined;
  return {
    id: definition.id,
    slug: definition.slug,
    description: definition.description,
    subject,
    rules: rulesOf(definition),
  };
}

export async function getAssessmentInfo(slug: string): Promise<AssessmentInfo | undefined> {
  const definition = getAssessmentDefinition(slug);
  return definition ? toInfo(definition) : undefined;
}

export async function listAssessmentInfos(): Promise<AssessmentInfo[]> {
  const infos = await Promise.all(listAssessmentDefinitions().map(toInfo));
  return infos.filter((i): i is AssessmentInfo => i !== undefined);
}

/** The assessment attached to a book or learning path, if there is one. */
export async function findAssessmentFor(type: SubjectType, ref: string): Promise<AssessmentInfo | undefined> {
  const definition = listAssessmentDefinitions().find((d) => d.subject.type === type && d.subject.ref === ref);
  return definition ? toInfo(definition) : undefined;
}

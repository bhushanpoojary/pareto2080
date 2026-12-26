import "server-only";
import { parseAssessmentDefinition } from "@/domain/assessment/schema";
import type { AssessmentDefinition } from "@/domain/assessment/types";
import linux from "./linux.json";
import docker from "./docker.json";
import kubernetes from "./kubernetes.json";
import openshift from "./openshift.json";

/**
 * Registry of assessments. To add one: create `<name>.json` next to this file (same shape as linux.json),
 * import it here and add it to `sources`. Content is validated when the server starts and in the unit tests.
 * This module is server-only: the answers must never be bundled into client code.
 */
const sources: ReadonlyArray<readonly [string, unknown]> = [
  ["linux.json", linux],
  ["docker.json", docker],
  ["kubernetes.json", kubernetes],
  ["openshift.json", openshift],
];

const definitions: readonly AssessmentDefinition[] = sources.map(([name, json]) => parseAssessmentDefinition(json, name));

const slugs = new Set<string>();
for (const d of definitions) {
  if (slugs.has(d.slug)) throw new Error(`Duplicate assessment slug "${d.slug}"`);
  slugs.add(d.slug);
}

export function listAssessmentDefinitions(): readonly AssessmentDefinition[] {
  return definitions;
}

export function getAssessmentDefinition(slug: string): AssessmentDefinition | undefined {
  return definitions.find((d) => d.slug === slug);
}

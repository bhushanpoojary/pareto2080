import "server-only";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { site } from "@/data/site";
import { getAssessmentDefinition, listAssessmentDefinitions } from "@content/assessments";
import { AzureTableAssessmentRepository } from "./azure-table-repository";
import { resolveSubject } from "./catalog";
import { InMemoryAssessmentRepository } from "./memory-repository";
import type { AssessmentRepository } from "./records";
import { AssessmentService } from "./service";

function createRepository(): AssessmentRepository {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (connectionString) return new AzureTableAssessmentRepository(connectionString);

  // Fail closed: production must never silently fall back to storage that is lost on restart.
  if (process.env.NODE_ENV === "production") {
    throw new Error("AZURE_STORAGE_CONNECTION_STRING is not set; assessment results and certificates cannot be stored.");
  }
  console.warn("[assessments] AZURE_STORAGE_CONNECTION_STRING not set: using in-memory storage (development only).");
  return new InMemoryAssessmentRepository();
}

interface Registry {
  repository?: AssessmentRepository;
  service?: AssessmentService;
}

// Cached on globalThis so development hot reloads keep in-memory data and reuse one storage client.
const registry = ((globalThis as { __pareto2080Assessments?: Registry }).__pareto2080Assessments ??= {});

export function getAssessmentService(): AssessmentService {
  registry.service ??= new AssessmentService({
    repository: () => (registry.repository ??= createRepository()),
    definitions: {
      bySlug: getAssessmentDefinition,
      byId: (id) => listAssessmentDefinitions().find((d) => d.id === id),
    },
    resolveSubjectTitle: async (definition) => (await resolveSubject(definition))?.title,
    now: () => new Date(),
    rng: (max) => randomInt(max),
    randomBytes: (length) => randomBytes(length),
    newId: () => randomUUID(),
    issuerName: site.founder.name,
  });
  return registry.service;
}

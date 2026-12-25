import type { Technology, TechnologyId } from "../types";
import type { PrerequisiteGraph } from "./graph";

export type StepStatus = "known" | "recommended" | "target";

export interface PlanStep {
  technology: Technology;
  /** 1-based position in the full learning order. */
  position: number;
  status: StepStatus;
}

export interface LearningPlan {
  targets: readonly Technology[];
  /** Every technology involved; each appears after everything it depends on. */
  steps: readonly PlanStep[];
  /** Prerequisites the learner has not marked as known, in learning order. */
  recommended: readonly Technology[];
  /** Technologies on the path the learner has marked as known. */
  known: readonly Technology[];
}

/**
 * All transitive prerequisites of `targetId` in a valid learning order
 * (every technology appears after everything it depends on). The target is excluded.
 * Prerequisites shared through several routes appear exactly once.
 */
export function resolvePrerequisites(
  graph: PrerequisiteGraph,
  targetId: TechnologyId,
): readonly Technology[] {
  return orderedClosure(graph, [targetId]).filter((tech) => tech.id !== targetId);
}

/**
 * Builds a learning plan for one or more targets. Only technologies the learner explicitly
 * marked as known are skipped; knowing a technology does not silently mark its prerequisites.
 * Ids in `knownIds` that are not on the path are ignored, so stale saved state never breaks a plan.
 */
export function buildLearningPlan(
  graph: PrerequisiteGraph,
  targetIds: readonly TechnologyId[],
  knownIds: Iterable<TechnologyId> = [],
): LearningPlan {
  const known = new Set(knownIds);
  const targetSet = new Set(targetIds);
  const ordered = orderedClosure(graph, targetIds);

  const steps: PlanStep[] = ordered.map((technology, index) => ({
    technology,
    position: index + 1,
    status: known.has(technology.id)
      ? "known"
      : targetSet.has(technology.id)
        ? "target"
        : "recommended",
  }));

  return {
    targets: [...targetSet].map((id) => graph.get(id)),
    steps,
    recommended: steps.filter((s) => s.status === "recommended").map((s) => s.technology),
    known: steps.filter((s) => s.status === "known").map((s) => s.technology),
  };
}

/** Depth-first post-order walk: deterministic and dependency-respecting. */
function orderedClosure(
  graph: PrerequisiteGraph,
  targetIds: readonly TechnologyId[],
): Technology[] {
  const visited = new Set<TechnologyId>();
  const order: Technology[] = [];

  const visit = (id: TechnologyId): void => {
    if (visited.has(id)) return;
    visited.add(id);
    const tech = graph.get(id);
    for (const prerequisite of tech.prerequisites) visit(prerequisite);
    order.push(tech);
  };

  for (const id of targetIds) visit(id);
  return order;
}

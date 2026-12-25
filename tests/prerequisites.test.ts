import { describe, expect, it } from "vitest";
import {
  CircularDependencyError,
  DuplicateTechnologyError,
  PrerequisiteGraph,
  UnknownTechnologyError,
  buildLearningPlan,
  resolvePrerequisites,
} from "@/domain/prerequisites";
import type { Technology } from "@/domain/types";
import { technologies } from "@/data/technologies";

const tech = (id: string, prerequisites: string[] = []): Technology => ({
  id,
  name: id,
  category: "foundations",
  summary: `${id} summary`,
  prerequisites,
});

const ids = (list: readonly { id: string }[]) => list.map((t) => t.id);

describe("PrerequisiteGraph validation", () => {
  it("rejects a direct cycle and reports it in learning order", () => {
    const error = catchError(() => PrerequisiteGraph.from([tech("a", ["b"]), tech("b", ["a"])]));
    expect(error).toBeInstanceOf(CircularDependencyError);
    expect((error as CircularDependencyError).cycle).toEqual(["a", "b", "a"]);
  });

  it("rejects a longer cycle that is not reachable from the first technology", () => {
    const graph = [tech("root"), tech("a", ["c"]), tech("b", ["a"]), tech("c", ["b"])];
    expect(() => PrerequisiteGraph.from(graph)).toThrow(CircularDependencyError);
  });

  it("rejects a technology that is its own prerequisite", () => {
    expect(() => PrerequisiteGraph.from([tech("a", ["a"])])).toThrow(CircularDependencyError);
  });

  it("rejects unknown prerequisites and duplicate ids", () => {
    expect(() => PrerequisiteGraph.from([tech("a", ["ghost"])])).toThrow(UnknownTechnologyError);
    expect(() => PrerequisiteGraph.from([tech("a"), tech("a")])).toThrow(DuplicateTechnologyError);
  });

  it("exposes direct prerequisites and dependents", () => {
    const graph = PrerequisiteGraph.from([tech("a"), tech("b", ["a"]), tech("c", ["a"])]);
    expect(ids(graph.directPrerequisites("b"))).toEqual(["a"]);
    expect(ids(graph.directDependents("a"))).toEqual(["b", "c"]);
  });
});

describe("resolvePrerequisites", () => {
  const graph = PrerequisiteGraph.from(technologies);

  it("orders the production catalogue as Linux → Docker → Kubernetes", () => {
    expect(ids(resolvePrerequisites(graph, "openshift"))).toEqual(["linux", "docker", "kubernetes"]);
  });

  it("returns nothing for a technology without prerequisites", () => {
    expect(resolvePrerequisites(graph, "linux")).toEqual([]);
  });

  it("lists a shared prerequisite once and before everything that needs it (diamond)", () => {
    const diamond = PrerequisiteGraph.from([
      tech("base"),
      tech("left", ["base"]),
      tech("right", ["base"]),
      tech("top", ["left", "right"]),
    ]);
    const order = ids(resolvePrerequisites(diamond, "top"));
    expect(order).toEqual(["base", "left", "right"]);
    expect(order.filter((id) => id === "base")).toHaveLength(1);
  });

  it("supports future subjects through data alone", () => {
    const future = PrerequisiteGraph.from([
      tech("java"),
      tech("spring-boot", ["java"]),
      tech("docker"),
      tech("azure", ["docker"]),
      tech("system-design", ["spring-boot", "azure"]),
    ]);
    expect(ids(resolvePrerequisites(future, "system-design"))).toEqual([
      "java",
      "spring-boot",
      "docker",
      "azure",
    ]);
  });

  it("respects dependency order regardless of declaration order", () => {
    const shuffled = PrerequisiteGraph.from([tech("c", ["b"]), tech("b", ["a"]), tech("a")]);
    expect(ids(resolvePrerequisites(shuffled, "c"))).toEqual(["a", "b"]);
  });
});

describe("buildLearningPlan", () => {
  const graph = PrerequisiteGraph.from(technologies);

  it("recommends every prerequisite when nothing is known", () => {
    const plan = buildLearningPlan(graph, ["openshift"]);
    expect(ids(plan.recommended)).toEqual(["linux", "docker", "kubernetes"]);
    expect(plan.steps.map((s) => s.status)).toEqual(["recommended", "recommended", "recommended", "target"]);
    expect(plan.steps.map((s) => s.position)).toEqual([1, 2, 3, 4]);
  });

  it("skips technologies the learner already understands", () => {
    const plan = buildLearningPlan(graph, ["openshift"], ["linux", "docker"]);
    expect(ids(plan.recommended)).toEqual(["kubernetes"]);
    expect(ids(plan.known)).toEqual(["linux", "docker"]);
    expect(plan.steps.find((s) => s.technology.id === "linux")?.status).toBe("known");
  });

  it("does not infer knowledge of prerequisites from a known dependent", () => {
    const plan = buildLearningPlan(graph, ["openshift"], ["kubernetes"]);
    expect(ids(plan.recommended)).toEqual(["linux", "docker"]);
  });

  it("ignores stale or unrelated known ids", () => {
    const plan = buildLearningPlan(graph, ["docker"], ["not-a-technology", "openshift"]);
    expect(ids(plan.recommended)).toEqual(["linux"]);
    expect(plan.known).toEqual([]);
  });

  it("merges several targets and shares common prerequisites once", () => {
    const multi = PrerequisiteGraph.from([
      tech("linux"),
      tech("docker", ["linux"]),
      tech("kubernetes", ["docker"]),
      tech("git"),
      tech("ci", ["git", "linux"]),
    ]);
    const plan = buildLearningPlan(multi, ["kubernetes", "ci"]);
    expect(ids(plan.steps.map((s) => s.technology))).toEqual(["linux", "docker", "kubernetes", "git", "ci"]);
    expect(ids(plan.targets)).toEqual(["kubernetes", "ci"]);
  });

  it("marks a target the learner already knows as known", () => {
    const plan = buildLearningPlan(graph, ["docker"], ["docker"]);
    expect(plan.steps.find((s) => s.technology.id === "docker")?.status).toBe("known");
  });

  it("throws for an unknown target", () => {
    expect(() => buildLearningPlan(graph, ["nope"])).toThrow(UnknownTechnologyError);
  });
});

describe("production catalogue data", () => {
  it("forms a valid acyclic graph", () => {
    expect(() => PrerequisiteGraph.from(technologies)).not.toThrow();
  });
});

function catchError(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  return undefined;
}

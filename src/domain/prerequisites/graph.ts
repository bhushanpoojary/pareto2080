import type { Technology, TechnologyId } from "../types";

export class PrerequisiteGraphError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class DuplicateTechnologyError extends PrerequisiteGraphError {
  constructor(readonly id: TechnologyId) {
    super(`Duplicate technology id: "${id}"`);
  }
}

export class UnknownTechnologyError extends PrerequisiteGraphError {
  constructor(
    readonly id: TechnologyId,
    readonly referencedBy?: TechnologyId,
  ) {
    super(
      referencedBy
        ? `Technology "${referencedBy}" lists unknown prerequisite "${id}"`
        : `Unknown technology id: "${id}"`,
    );
  }
}

export class CircularDependencyError extends PrerequisiteGraphError {
  /** The cycle in learning order, first id repeated at the end, e.g. a → b → a. */
  constructor(readonly cycle: readonly TechnologyId[]) {
    super(`Circular prerequisite detected: ${cycle.join(" → ")}`);
  }
}

/**
 * Immutable, validated prerequisite graph. Construction fails if ids are duplicated,
 * a prerequisite refers to an unknown technology, or the graph contains a cycle,
 * so every consumer can rely on it being a DAG.
 */
export class PrerequisiteGraph {
  private readonly byId: ReadonlyMap<TechnologyId, Technology>;
  private readonly dependentsById: ReadonlyMap<TechnologyId, readonly TechnologyId[]>;

  private constructor(technologies: readonly Technology[]) {
    const byId = new Map<TechnologyId, Technology>();
    for (const tech of technologies) {
      if (byId.has(tech.id)) throw new DuplicateTechnologyError(tech.id);
      byId.set(tech.id, { ...tech, prerequisites: [...new Set(tech.prerequisites)] });
    }

    const dependents = new Map<TechnologyId, TechnologyId[]>();
    for (const tech of byId.values()) {
      for (const prerequisite of tech.prerequisites) {
        if (!byId.has(prerequisite)) throw new UnknownTechnologyError(prerequisite, tech.id);
        dependents.set(prerequisite, [...(dependents.get(prerequisite) ?? []), tech.id]);
      }
    }

    this.byId = byId;
    this.dependentsById = dependents;
    this.assertAcyclic();
  }

  static from(technologies: readonly Technology[]): PrerequisiteGraph {
    return new PrerequisiteGraph(technologies);
  }

  has(id: TechnologyId): boolean {
    return this.byId.has(id);
  }

  get(id: TechnologyId): Technology {
    const tech = this.byId.get(id);
    if (!tech) throw new UnknownTechnologyError(id);
    return tech;
  }

  all(): readonly Technology[] {
    return [...this.byId.values()];
  }

  directPrerequisites(id: TechnologyId): readonly Technology[] {
    return this.get(id).prerequisites.map((p) => this.get(p));
  }

  /** Technologies that list `id` as a direct prerequisite (what it unlocks). */
  directDependents(id: TechnologyId): readonly Technology[] {
    this.get(id);
    return (this.dependentsById.get(id) ?? []).map((d) => this.get(d));
  }

  private assertAcyclic(): void {
    const WHITE = 0;
    const GREY = 1;
    const BLACK = 2;
    const colour = new Map<TechnologyId, number>();
    const stack: TechnologyId[] = [];

    const visit = (id: TechnologyId): void => {
      colour.set(id, GREY);
      stack.push(id);
      for (const prerequisite of this.byId.get(id)!.prerequisites) {
        const state = colour.get(prerequisite) ?? WHITE;
        if (state === GREY) {
          const start = stack.indexOf(prerequisite);
          // The stack runs dependent → prerequisite; reverse it to read in learning order.
          const cycle = [...stack.slice(start), prerequisite].reverse();
          throw new CircularDependencyError(cycle);
        }
        if (state === WHITE) visit(prerequisite);
      }
      stack.pop();
      colour.set(id, BLACK);
    };

    for (const id of this.byId.keys()) {
      if ((colour.get(id) ?? WHITE) === WHITE) visit(id);
    }
  }
}

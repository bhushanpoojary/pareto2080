import { describe, expect, it } from "vitest";
import { activeCategories, booksInCategory } from "@/domain/categories";
import { PrerequisiteGraph } from "@/domain/prerequisites";
import { books } from "@/data/books";
import { categories } from "@/data/categories";
import { technologies } from "@/data/technologies";
import type { Category } from "@/domain/types";

const category = (id: string): Category => ({ id, name: id, summary: id, description: [id] });

describe("categories", () => {
  it("hides categories that have no books", () => {
    const result = activeCategories([category("devops"), category("databases")], [{ categoryId: "devops" }]);
    expect(result.map((c) => c.id)).toEqual(["devops"]);
  });

  it("lists a category's books in series order", () => {
    const result = booksInCategory(
      [
        { categoryId: "a", seriesNumber: 2 },
        { categoryId: "b", seriesNumber: 1 },
        { categoryId: "a", seriesNumber: 1 },
      ],
      "a",
    );
    expect(result.map((b) => b.seriesNumber)).toEqual([1, 2]);
  });

  describe("production catalogue", () => {
    it("puts Linux, Docker, Kubernetes and OpenShift in DevOps & Cloud Native", () => {
      const devops = categories.find((c) => c.id === "devops-cloud-native");
      expect(devops?.name).toBe("DevOps & Cloud Native");
      expect(booksInCategory(books, "devops-cloud-native").map((b) => b.technologyId)).toEqual([
        "linux",
        "docker",
        "kubernetes",
        "openshift",
      ]);
    });

    it("assigns every book to a defined category", () => {
      const ids = new Set(categories.map((c) => c.id));
      for (const book of books) expect(ids.has(book.categoryId), book.slug).toBe(true);
    });

    it("has unique category ids that are safe URL slugs", () => {
      const ids = categories.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("points each learning path at a real technology", () => {
      const graph = PrerequisiteGraph.from(technologies);
      for (const c of categories) if (c.pathTargetId) expect(graph.has(c.pathTargetId), c.id).toBe(true);
    });
  });
});

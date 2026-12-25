import { describe, expect, it } from "vitest";
import { normalize, searchDocuments } from "@/domain/search/engine";
import { searchCatalogue } from "@/domain/search/catalogue";
import { technologies } from "@/data/technologies";
import { books } from "@/data/books";
import { resources } from "@/data/resources";
import type { BookSummary } from "@/domain/types";

const snapshot = {
  technologies,
  books: books as readonly BookSummary[],
  resources,
};

describe("search engine", () => {
  const docs = [
    { id: "1", title: "OpenShift", keywords: ["ocp", "red hat"] },
    { id: "2", title: "Kubernetes", keywords: ["k8s"] },
    { id: "3", title: "Docker", keywords: [] },
  ];

  it("is case- and punctuation-insensitive", () => {
    expect(searchDocuments(docs, "  OPEN-shift ")[0]?.document.id).toBe("1");
    expect(normalize("C# & .NET")).toBe("c# .net");
  });

  it("matches aliases and prefixes", () => {
    expect(searchDocuments(docs, "k8s")[0]?.document.id).toBe("2");
    expect(searchDocuments(docs, "dock")[0]?.document.id).toBe("3");
    expect(searchDocuments(docs, "red hat")[0]?.document.id).toBe("1");
  });

  it("requires every token to match and returns nothing for blank queries", () => {
    expect(searchDocuments(docs, "docker kubernetes")).toEqual([]);
    expect(searchDocuments(docs, "   ")).toEqual([]);
  });
});

describe("catalogue search", () => {
  it("finds the OpenShift book and its path resource", () => {
    const result = searchCatalogue(snapshot, "OpenShift");
    expect(result.primaryTechnology?.id).toBe("openshift");
    expect(result.books.map((b) => b.slug)).toContain("openshift-the-essential-20");
    expect(result.resources.some((r) => r.technologyIds.includes("openshift"))).toBe(true);
  });

  it("resolves the k8s alias", () => {
    expect(searchCatalogue(snapshot, "k8s").primaryTechnology?.id).toBe("kubernetes");
  });

  it("returns empty results for an unknown subject", () => {
    const result = searchCatalogue(snapshot, "cobol");
    expect(result.technologies).toEqual([]);
    expect(result.books).toEqual([]);
  });
});

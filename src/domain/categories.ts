import type { Book, Category } from "./types";

/** Categories that currently have at least one book. Empty categories are never displayed. */
export function activeCategories(categories: readonly Category[], books: readonly Pick<Book, "categoryId">[]): Category[] {
  const used = new Set(books.map((b) => b.categoryId));
  return categories.filter((c) => used.has(c.id));
}

/** Books in a category, in series order. */
export function booksInCategory<T extends Pick<Book, "categoryId" | "seriesNumber">>(books: readonly T[], categoryId: string): T[] {
  return books.filter((b) => b.categoryId === categoryId).sort((a, b) => a.seriesNumber - b.seriesNumber);
}

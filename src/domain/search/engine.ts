export interface SearchDocument {
  id: string;
  title: string;
  /** Extra searchable terms: aliases, technology names, topics. */
  keywords: readonly string[];
}

export interface SearchHit<T extends SearchDocument> {
  document: T;
  score: number;
}

/** Lower-case, strip diacritics and punctuation (keeping # + . which are meaningful: c#, c++, .net). */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenize(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((t) => t.length > 0);
}

function scoreToken(token: string, titleWords: string[], keywordTerms: string[], title: string): number {
  let best = 0;
  for (const word of titleWords) {
    if (word === token) best = Math.max(best, 40);
    else if (word.startsWith(token)) best = Math.max(best, 30);
  }
  for (const term of keywordTerms) {
    if (term === token) best = Math.max(best, 35);
    else if (term.startsWith(token)) best = Math.max(best, 25);
  }
  if (best === 0) {
    if (title.includes(token)) best = 15;
    else if (keywordTerms.some((term) => term.includes(token))) best = 10;
  }
  return best;
}

/**
 * Ranks documents against a free-text query. Every query token must match the title or a
 * keyword (AND semantics); exact and prefix matches on titles rank highest.
 */
export function searchDocuments<T extends SearchDocument>(
  documents: readonly T[],
  query: string,
  limit = 20,
): SearchHit<T>[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const phrase = tokens.join(" ");

  const hits: SearchHit<T>[] = [];
  for (const document of documents) {
    const title = normalize(document.title);
    const titleWords = title.split(" ");
    const keywordTerms = document.keywords.flatMap((k) => {
      const normalised = normalize(k);
      return normalised.includes(" ") ? [normalised, ...normalised.split(" ")] : [normalised];
    });

    let score = 0;
    let matchedAll = true;
    for (const token of tokens) {
      const tokenScore = scoreToken(token, titleWords, keywordTerms, title);
      if (tokenScore === 0) {
        matchedAll = false;
        break;
      }
      score += tokenScore;
    }
    if (!matchedAll) continue;

    if (title === phrase) score += 60;
    else if (title.startsWith(phrase)) score += 30;
    if (keywordTerms.includes(phrase)) score += 20;
    hits.push({ document, score });
  }

  return hits
    .sort((a, b) => b.score - a.score || a.document.title.localeCompare(b.document.title))
    .slice(0, limit);
}

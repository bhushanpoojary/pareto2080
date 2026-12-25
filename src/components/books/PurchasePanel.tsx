import { Download, Mail, ShoppingBag } from "lucide-react";
import type { Book } from "@/domain/types";
import { site } from "@/data/site";
import { commerce } from "@/data/commerce";
import { Button, ButtonLink, buttonClasses } from "@/components/ui/Button";

/**
 * Download and purchase area. Payments are not implemented in Phase 1, so the premium purchase
 * button is rendered disabled and the learner is offered a real way to ask for release news.
 * In Phase 2 `commerce.purchasesEnabled` and a checkout URL replace the disabled button.
 */
export function PurchasePanel({ book }: { book: Book }) {
  const notifyHref = `mailto:${site.contact.email}?subject=${encodeURIComponent(
    `Release news: ${book.title} — ${book.subtitle}`,
  )}`;
  const free = book.freeDownload;

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
      {free && (
        <div className="mb-6 border-b border-line pb-6">
          <h2 className="text-lg font-bold">Free download</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">{free.note}</p>
          <a href={free.href} download className={buttonClasses("primary", "lg", "mt-4 w-full")}>
            <Download aria-hidden className="h-5 w-5" />
            {free.label}
          </a>
          <p className="mt-2 text-center text-xs text-ink-soft">
            {free.format} · {free.sizeLabel}
          </p>
        </div>
      )}

      <h2 className="text-lg font-bold">{free ? "Premium edition" : "Get the book"}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {commerce.purchasesEnabled
          ? "Purchase the premium edition."
          : "A premium edition with companion labs is not on sale yet."}
      </p>

      <div className="mt-5 flex flex-col gap-3">
        <Button variant={free ? "secondary" : "primary"} size="lg" disabled aria-disabled="true">
          <ShoppingBag aria-hidden className="h-5 w-5" />
          Premium edition — not yet available
        </Button>
        <ButtonLink href={notifyHref} external variant="secondary" size="lg">
          <Mail aria-hidden className="h-5 w-5" />
          Ask for release news
        </ButtonLink>
      </div>

      {!free && (
        <div className="mt-6 border-t border-line pt-5">
          <h3 className="text-sm font-semibold text-navy">Free sample chapter</h3>
          {book.sampleChapter ? (
            <ButtonLink href={book.sampleChapter.href} external variant="ghost" className="-ml-4 mt-2">
              <Download aria-hidden className="h-4 w-4" />
              {book.sampleChapter.title}
              {book.sampleChapter.pages ? ` (${book.sampleChapter.pages})` : ""}
            </ButtonLink>
          ) : (
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              No sample chapter has been published yet. One will be added here when the author selects it.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

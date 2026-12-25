import { Download, Mail, ShoppingBag } from "lucide-react";
import type { Book } from "@/domain/types";
import { site } from "@/data/site";
import { commerce } from "@/data/commerce";
import { Button, ButtonLink } from "@/components/ui/Button";

/**
 * Premium purchase area. Payments are not implemented in Phase 1, so the purchase button is
 * rendered disabled and the learner is offered a real way to ask for release news instead.
 * In Phase 2 `commerce.purchasesEnabled` and a checkout URL replace the disabled button.
 */
export function PurchasePanel({ book }: { book: Book }) {
  const notifyHref = `mailto:${site.contact.email}?subject=${encodeURIComponent(
    `Release news: ${book.title} — ${book.subtitle}`,
  )}`;

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
      <h2 className="text-lg font-bold">Get the book</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {commerce.purchasesEnabled
          ? "Purchase the premium edition."
          : "The premium edition (full book and companion labs) is not on sale yet."}
      </p>

      <div className="mt-5 flex flex-col gap-3">
        <Button variant="primary" size="lg" disabled aria-disabled="true">
          <ShoppingBag aria-hidden className="h-5 w-5" />
          Premium edition — not yet available
        </Button>
        <ButtonLink href={notifyHref} external variant="secondary" size="lg">
          <Mail aria-hidden className="h-5 w-5" />
          Ask for release news
        </ButtonLink>
      </div>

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
    </div>
  );
}

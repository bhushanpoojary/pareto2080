import Image from "next/image";
import type { BookSummary } from "@/domain/types";
import { cn } from "@/lib/cn";

/**
 * The series cover, drawn in HTML/CSS so it stays crisp at every size and is driven by catalogue data.
 * All dimensions use container-query units (cqw = 1% of the cover width), so the cover scales
 * with its container. The cover is 5:7, i.e. 140cqw tall.
 */
export function BookCover({ book, className, priority }: { book: BookSummary; className?: string; priority?: boolean }) {
  const { cover } = book;
  const titleSize = Math.min(13.5, 66 / (book.title.length * 0.74));
  const footnote =
    book.status === "available"
      ? "First digital edition"
      : book.status === "free-release-candidate" || book.status === "approved-pending-checks"
        ? "First digital edition · release candidate"
        : "Planned title";

  return (
    <div
      role="img"
      aria-label={`Cover of ${book.title}: ${book.subtitle}, by ${book.author}`}
      className={cn("relative aspect-[5/7] w-full overflow-hidden rounded-[3px] bg-white shadow-lift ring-1 ring-navy/10", className)}
      style={{ containerType: "inline-size" }}
    >
      <div className="absolute inset-0 flex flex-col" aria-hidden>
        <div className="flex shrink-0 items-center" style={{ height: "13%", padding: "0 7%" }}>
          <Image
            src="/brand/Pareto2080_Logo.svg"
            alt=""
            width={1457}
            height={292}
            unoptimized
            priority={priority}
            style={{ width: "50%", height: "auto" }}
          />
        </div>
        <div
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-navy"
          style={{ margin: "0 4% 4%", padding: "5% 6% 3.5%" }}
        >
          <p className="font-bold uppercase text-blue-300" style={{ fontSize: "2.6cqw", letterSpacing: "0.04em" }}>
            Pareto Learning Series / Book {String(book.seriesNumber).padStart(2, "0")}
          </p>
          <p className="font-extrabold uppercase leading-none text-white" style={{ fontSize: `${titleSize}cqw`, marginTop: "3.5cqw" }}>
            {book.title}
          </p>
          <p className="font-bold text-blue-300" style={{ fontSize: "6cqw", marginTop: "1.2cqw" }}>
            {book.subtitle}
          </p>
          <p className="text-blue-50" style={{ fontSize: "3.5cqw", lineHeight: 1.35, marginTop: "2.5cqw" }}>
            {cover.blurb}
          </p>

          <div className="mt-auto border-t border-white/15" style={{ paddingTop: "3cqw" }}>
            <div className="overflow-hidden rounded-[2px] bg-[#081a34]">
              <div
                className="flex items-center bg-[#1877F2] font-bold text-white"
                style={{ padding: "1.2cqw 3cqw", fontSize: "2.4cqw", gap: "3cqw" }}
              >
                <span style={{ letterSpacing: "0.3em" }}>● ● ●</span>
                <span>bash</span>
              </div>
              <div className="font-mono" style={{ padding: "2cqw 3.5cqw", fontSize: "2.8cqw", lineHeight: 1.4 }}>
                {cover.terminal.map((line) => (
                  <div key={line.command}>
                    <div className="text-blue-300">$ {line.command}</div>
                    {line.output && <div className="text-white">{line.output}</div>}
                  </div>
                ))}
              </div>
            </div>

            <p className="font-extrabold text-white" style={{ fontSize: "4.6cqw", marginTop: "3cqw" }}>
              {book.author}
            </p>
            <p className="text-blue-100" style={{ fontSize: "2.4cqw", marginTop: "0.8cqw" }}>
              {footnote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

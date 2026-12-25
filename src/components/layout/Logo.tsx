import Image from "next/image";
import Link from "next/link";
import { site } from "@/data/site";

export function Logo({ className = "h-8 w-auto sm:h-9" }: { className?: string }) {
  return (
    <Link href="/" aria-label={`${site.name} — ${site.tagline} Home`} className="inline-flex rounded">
      <Image
        src="/brand/Pareto2080_Logo.svg"
        alt=""
        width={1457}
        height={292}
        unoptimized
        className={className}
      />
    </Link>
  );
}

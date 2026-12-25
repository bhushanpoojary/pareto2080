"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { isValidCertificateId } from "@/domain/assessment/certificate-id";

/** Lets someone type a certificate ID and open its verification page. */
export function VerifyForm() {
  const router = useRouter();
  const uid = useId();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="max-w-xl"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const id = value.trim().toUpperCase();
        if (!isValidCertificateId(id)) {
          setError("That does not look like a certificate ID. It starts with P2080- and has three groups of four characters.");
          return;
        }
        setError(null);
        router.push(`/verify/${id}/`);
      }}
    >
      <label htmlFor={`${uid}-id`} className="block text-sm font-semibold text-navy">
        Certificate ID
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`${uid}-id`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="P2080-LINUX-XXXX-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${uid}-error` : undefined}
          className="min-w-0 flex-1 rounded-lg border border-navy/25 bg-white px-3.5 py-3 font-mono text-base placeholder:text-slate-500"
        />
        <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 font-semibold text-white hover:bg-brand-700">
          <Search aria-hidden className="h-5 w-5" />
          Verify
        </button>
      </div>
      {error && (
        <p id={`${uid}-error`} role="alert" className="mt-3 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
    </form>
  );
}

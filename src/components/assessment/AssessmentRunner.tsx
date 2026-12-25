"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, ListChecks, Loader2, PlayCircle, RotateCcw, ShieldCheck, Target, Award } from "lucide-react";
import type { AssessmentInfo, AttemptResult, StartedAttempt } from "@/domain/assessment/api";
import { ApiError, assessmentApi } from "@/lib/assessment-client";
import { Button } from "@/components/ui/Button";
import { CERTIFICATE_DISCLAIMER } from "@/domain/assessment/copy";
import { ResultsView } from "./ResultsView";
import { TakingView } from "./TakingView";

type Phase = "intro" | "starting" | "taking" | "submitting" | "results";

interface Saved {
  attemptId: string;
  answers: Record<string, string>;
  index: number;
}

const storageKey = (slug: string) => `pareto2080:assessment:${slug}`;

function readSaved(slug: string): Saved | null {
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    if (!raw) return null;
    const value = JSON.parse(raw) as Partial<Saved>;
    return typeof value.attemptId === "string" ? { attemptId: value.attemptId, answers: value.answers ?? {}, index: value.index ?? 0 } : null;
  } catch {
    return null;
  }
}

/**
 * Orchestrates one assessment from intro to results. It is driven entirely by the server: the questions it
 * shows, the deadline, the score and the certificate all come from the API. Only the learner's current
 * selections are kept in the browser (so a refresh does not lose them); they contain no answers key.
 */
export function AssessmentRunner({ info }: { info: Pick<AssessmentInfo, "slug" | "rules" | "subject"> }) {
  const { slug, rules, subject } = info;
  const [phase, setPhase] = useState<Phase>("intro");
  const [attempt, setAttempt] = useState<StartedAttempt | null>(null);
  const [offsetMs, setOffsetMs] = useState(0);
  const [initial, setInitial] = useState<{ answers: Record<string, string>; index: number }>({ answers: {}, index: 0 });
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const submittingRef = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSaved(readSaved(slug));
  }, [slug]);

  const persist = useCallback(
    (attemptId: string, answers: Record<string, string>, index: number) => {
      try {
        window.localStorage.setItem(storageKey(slug), JSON.stringify({ attemptId, answers, index }));
      } catch {
        // Storage unavailable: the attempt still works, it just cannot be resumed after a refresh.
      }
    },
    [slug],
  );
  const clearSaved = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey(slug));
    } catch {
      /* ignore */
    }
    setSaved(null);
  }, [slug]);

  const scrollToTop = () => topRef.current?.scrollIntoView({ block: "start" });

  const begin = (started: StartedAttempt, answers: Record<string, string>, index: number) => {
    setAttempt(started);
    setOffsetMs(Date.parse(started.serverNow) - Date.now());
    setInitial({ answers, index });
    setResult(null);
    setError(null);
    submittingRef.current = false;
    persist(started.attemptId, answers, index);
    setPhase("taking");
    scrollToTop();
  };

  const start = async () => {
    setPhase("starting");
    setError(null);
    try {
      begin(await assessmentApi.start(slug), {}, 0);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not start the assessment.");
      setPhase(result ? "results" : "intro");
    }
  };

  const resume = async () => {
    if (!saved) return;
    setPhase("starting");
    setError(null);
    try {
      const state = await assessmentApi.get(saved.attemptId);
      if (state.status === "in-progress") {
        begin(state, saved.answers, saved.index);
      } else {
        clearSaved();
        setResult(state);
        setPhase("results");
        scrollToTop();
      }
    } catch (e) {
      clearSaved();
      setError(e instanceof ApiError && e.code !== "network" ? "That attempt is no longer available. Please start a new one." : "Could not reach the server. Try again.");
      setPhase("intro");
    }
  };

  const submit = async (answers: Record<string, string>, auto: boolean) => {
    if (!attempt || submittingRef.current) return;
    submittingRef.current = true;
    setPhase("submitting");
    setError(null);
    try {
      const scored = await assessmentApi.submit(attempt.attemptId, answers);
      clearSaved();
      setResult(scored);
      setPhase("results");
      scrollToTop();
    } catch (e) {
      submittingRef.current = false;
      setError(
        (e instanceof ApiError ? e.message : "Could not submit your answers.") +
          (auto ? " Time is up, so please try submitting again." : " Your answers are still here; try again."),
      );
      setPhase("taking");
    }
  };

  return (
    <div ref={topRef} className="scroll-mt-20">
      {(phase === "intro" || phase === "starting") && (
        <Intro
          rules={rules}
          subjectTitle={subject.title}
          busy={phase === "starting"}
          error={error}
          canResume={saved !== null}
          onStart={() => {
            clearSaved();
            void start();
          }}
          onResume={() => void resume()}
        />
      )}

      {(phase === "taking" || phase === "submitting") && attempt && (
        <TakingView
          key={attempt.attemptId}
          attempt={attempt}
          offsetMs={offsetMs}
          initialAnswers={initial.answers}
          initialIndex={initial.index}
          submitting={phase === "submitting"}
          error={error}
          onProgress={(answers, index) => persist(attempt.attemptId, answers, index)}
          onSubmit={(answers, auto) => void submit(answers, auto)}
        />
      )}

      {phase === "results" && result && (
        <>
          {error && (
            <p role="alert" className="mb-6 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900">
              {error}
            </p>
          )}
          <ResultsView
            result={result}
            subjectTitle={subject.title}
            retaking={false}
            onRetake={() => void start()}
            onCertificateIssued={(certificate) => setResult((r) => (r ? { ...r, certificate } : r))}
          />
        </>
      )}
    </div>
  );
}

function Intro({
  rules,
  subjectTitle,
  busy,
  error,
  canResume,
  onStart,
  onResume,
}: {
  rules: AssessmentInfo["rules"];
  subjectTitle: string;
  busy: boolean;
  error: string | null;
  canResume: boolean;
  onStart: () => void;
  onResume: () => void;
}) {
  const points = [
    { icon: ListChecks, title: `${rules.questionCount} multiple-choice questions`, body: "Four options each, one correct answer. Question and option order are shuffled every time." },
    { icon: Clock, title: `${rules.durationMinutes} minutes`, body: "The timer starts when you press Start. Your answers are submitted automatically when time runs out." },
    { icon: Target, title: `${rules.passMarkPercent}% to pass`, body: `You need ${rules.requiredCorrect} of ${rules.questionCount} correct. Unanswered questions count as incorrect.` },
    { icon: RotateCcw, title: "Free, unlimited retakes", body: "After submitting you see your score, the questions you missed and an explanation for each." },
    { icon: Award, title: "Free certificate", body: "Pass within the time limit and download a PDF Certificate of Achievement with a public verification link." },
    { icon: ShieldCheck, title: "Scored on the server", body: "Answers are checked after you submit. The correct answers are never sent to your browser beforehand." },
  ];

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-card sm:p-8">
      <h2 className="text-2xl font-bold">Before you begin</h2>
      <p className="mt-2 text-ink-muted">Assessment for {subjectTitle}.</p>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2">
        {points.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Icon aria-hidden className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-navy">{title}</h3>
              <p className="mt-0.5 text-sm leading-relaxed text-ink-muted">{body}</p>
            </div>
          </li>
        ))}
      </ul>

      {error && (
        <p role="alert" className="mt-6 rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-900">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button variant="primary" size="lg" onClick={onStart} disabled={busy}>
          {busy ? <Loader2 aria-hidden className="h-5 w-5 animate-spin" /> : <PlayCircle aria-hidden className="h-5 w-5" />}
          {busy ? "Starting…" : canResume ? "Start a new attempt" : "Start the assessment"}
        </Button>
        {canResume && (
          <Button variant="secondary" size="lg" onClick={onResume} disabled={busy}>
            Resume your attempt
          </Button>
        )}
      </div>

      <p className="mt-6 border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">{CERTIFICATE_DISCLAIMER}</p>
    </div>
  );
}

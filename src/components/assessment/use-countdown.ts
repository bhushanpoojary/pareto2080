"use client";

import { useEffect, useRef, useState } from "react";

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Counts down to a server-issued deadline. `offsetMs` (server time minus local time when the
 * deadline was received) corrects for a wrong device clock. `onExpire` fires once.
 */
export function useCountdown(expiresAt: string, offsetMs: number, onExpire: () => void): number {
  const deadline = Date.parse(expiresAt);
  const secondsLeft = () => Math.max(0, Math.ceil((deadline - (Date.now() + offsetMs)) / 1000));
  const [remaining, setRemaining] = useState(secondsLeft);
  const expireRef = useRef(onExpire);
  const firedRef = useRef(false);

  useEffect(() => {
    expireRef.current = onExpire;
  });

  useEffect(() => {
    firedRef.current = false;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - (Date.now() + offsetMs)) / 1000));
      setRemaining(left);
      if (left === 0 && !firedRef.current) {
        firedRef.current = true;
        expireRef.current();
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [deadline, offsetMs]);

  return remaining;
}

/** Spoken time warnings (not every second) for assistive technology. */
export function timeAnnouncement(secondsLeft: number): string {
  if (secondsLeft === 300) return "5 minutes remaining.";
  if (secondsLeft === 60) return "1 minute remaining.";
  if (secondsLeft === 30) return "30 seconds remaining.";
  if (secondsLeft === 0) return "Time is up. Submitting your answers.";
  return "";
}

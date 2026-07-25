"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { localDateKey, type DayState } from "@/lib/logic";

type SaveStatus = "idle" | "saving" | "saved" | "error";

type DayResponse = {
  day: DayState;
  streak: number;
  isComplete: boolean;
};

export function useDay() {
  const [dateKey, setDateKey] = useState<string>(() => localDateKey(new Date()));
  const [day, setDay] = useState<DayState | null>(null);
  const [streak, setStreak] = useState(0);
  const [complete, setComplete] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

  const pendingPatch = useRef<Record<string, unknown>>({});
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Track the date we're currently loading so a late response can't clobber a newer day.
  const activeDate = useRef(dateKey);

  const fetchDay = useCallback(async (key: string) => {
    activeDate.current = key;
    const res = await fetch(`/api/day?date=${key}`, { cache: "no-store" });
    const data: DayResponse = await res.json();
    if (activeDate.current !== key) return; // a rollover happened mid-flight
    setDay(data.day);
    setStreak(data.streak);
    setComplete(data.isComplete);
  }, []);

  // Initial load.
  useEffect(() => {
    fetchDay(dateKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flush = useCallback(async () => {
    if (Object.keys(pendingPatch.current).length === 0) return;
    const patch = pendingPatch.current;
    pendingPatch.current = {};
    const key = activeDate.current;
    setSaveStatus("saving");
    try {
      const res = await fetch("/api/day", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: key, patch }),
        // keepalive lets an in-flight save complete even if the tab is
        // navigating away or closing — critical for a last-second note edit.
        keepalive: true,
      });
      const data: DayResponse = await res.json();
      // Only accept server truth for streak/complete; keep local field values
      // (user may have typed more since the request started).
      setStreak(data.streak);
      setComplete(data.isComplete);
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 1200);
    } catch {
      setSaveStatus("error");
    }
  }, []);

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 400);
  }, [flush]);

  // Apply an optimistic local change and queue it for saving.
  const update = useCallback(
    (patch: Partial<DayState>) => {
      setDay((prev) => (prev ? { ...prev, ...patch } : prev));
      Object.assign(pendingPatch.current, patch);
      scheduleSave();
    },
    [scheduleSave]
  );

  // Midnight rollover: check the local date periodically; when it flips, flush
  // any pending save and load the fresh (auto-created, carry-over seeded) day.
  useEffect(() => {
    const id = setInterval(() => {
      const nowKey = localDateKey(new Date());
      if (nowKey !== activeDate.current) {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        flush().finally(() => {
          setDateKey(nowKey);
          fetchDay(nowKey);
        });
      }
    }, 15000);
    return () => clearInterval(id);
  }, [flush, fetchDay]);

  // Best-effort flush if the tab is hidden/closed.
  useEffect(() => {
    const onHide = () => {
      if (Object.keys(pendingPatch.current).length > 0) flush();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onHide);
    };
  }, [flush]);

  return { dateKey, day, streak, complete, saveStatus, update };
}

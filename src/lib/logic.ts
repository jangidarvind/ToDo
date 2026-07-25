// Shared domain logic — used by both the server (API routes) and the client (UI).
// Keeping it in one place means completion/streak rules can never drift apart.

export type DayState = {
  date: string;
  cat1: boolean;
  cat2: boolean;
  cat3: boolean;
  apps: number;
  jobmsgs: number;
  salesnav: number;
  coldemail: boolean;
  skill: boolean;
  skillNote: string;
  startup: boolean;
  startupNote: string;
  notesForTomorrow: string;
  carriedOver: string;
  completed: boolean;
};

// Counter targets.
export const TARGETS = { apps: 10, jobmsgs: 10, salesnav: 10 } as const;

// The six boolean "core" items.
export const CORE_KEYS = [
  "cat1",
  "cat2",
  "cat3",
  "coldemail",
  "skill",
  "startup",
] as const;

export const COUNTER_KEYS = ["apps", "jobmsgs", "salesnav"] as const;

// Total number of things that must be "done" for a fully complete day:
// 6 core booleans + 3 counters hitting target = 9.
export const TOTAL_ITEMS = CORE_KEYS.length + COUNTER_KEYS.length;

export function coreDoneCount(d: DayState): number {
  return CORE_KEYS.filter((k) => d[k]).length;
}

export function countersHitCount(d: DayState): number {
  return COUNTER_KEYS.filter((k) => d[k] >= TARGETS[k]).length;
}

export function doneCount(d: DayState): number {
  return coreDoneCount(d) + countersHitCount(d);
}

// Derived completion — every core item done AND every counter at/over target.
// This is the real source of truth for "was this day fully executed".
export function isComplete(d: DayState): boolean {
  return doneCount(d) === TOTAL_ITEMS;
}

// ---- Date helpers (all operate on LOCAL calendar dates) ----

export function pad(n: number): string {
  return n < 10 ? "0" + n : "" + n;
}

// "YYYY-MM-DD" for a Date, in the machine's local timezone.
export function localDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Parse "YYYY-MM-DD" into a local Date (noon, to dodge DST edges).
export function parseDateKey(key: string): Date {
  const [y, m, day] = key.split("-").map(Number);
  return new Date(y, m - 1, day, 12, 0, 0, 0);
}

export function isSundayKey(key: string): boolean {
  return parseDateKey(key).getDay() === 0;
}

export function weekdayLabel(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", { weekday: "long" });
}

export function longDateLabel(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function shortDateLabel(key: string): string {
  return parseDateKey(key).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

// Streak: consecutive fully-complete REQUIRED days (Sundays are skipped, never
// breaking the chain). Walk backwards from `todayKey`. Today not-yet-complete
// does not break the streak — it just isn't counted yet.
export function calcStreak(days: DayState[], todayKey: string): number {
  const byDate = new Map(days.map((d) => [d.date, d]));
  let streak = 0;
  const cursor = parseDateKey(todayKey);

  // Safety bound: never loop more than ~2 years.
  for (let i = 0; i < 800; i++) {
    const key = localDateKey(cursor);
    const isToday = key === todayKey;
    const sunday = cursor.getDay() === 0;

    if (!sunday) {
      const day = byDate.get(key);
      const complete = day ? isComplete(day) : false;
      if (complete) {
        streak++;
      } else if (!isToday) {
        // A past required day that wasn't completed breaks the chain.
        break;
      }
      // If it's today and incomplete, fall through without counting or breaking.
    }
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

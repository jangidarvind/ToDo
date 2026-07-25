import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcStreak, isComplete, type DayState } from "@/lib/logic";

export const dynamic = "force-dynamic";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Fields a client is allowed to write, with their coercion.
const NUMERIC = new Set(["apps", "jobmsgs", "salesnav"]);
const BOOLEAN = new Set([
  "cat1",
  "cat2",
  "cat3",
  "coldemail",
  "skill",
  "startup",
  "completed",
]);
const STRING = new Set(["skillNote", "startupNote", "notesForTomorrow"]);

function toState(row: Record<string, unknown>): DayState {
  return {
    date: row.date as string,
    cat1: row.cat1 as boolean,
    cat2: row.cat2 as boolean,
    cat3: row.cat3 as boolean,
    apps: row.apps as number,
    jobmsgs: row.jobmsgs as number,
    salesnav: row.salesnav as number,
    coldemail: row.coldemail as boolean,
    skill: row.skill as boolean,
    skillNote: row.skillNote as string,
    startup: row.startup as boolean,
    startupNote: row.startupNote as string,
    notesForTomorrow: row.notesForTomorrow as string,
    carriedOver: row.carriedOver as string,
    completed: row.completed as boolean,
  };
}

async function streakFor(todayKey: string): Promise<number> {
  const all = await prisma.day.findMany({ orderBy: { date: "desc" } });
  return calcStreak(all.map(toState), todayKey);
}

// GET /api/day?date=YYYY-MM-DD
// Ensures the day exists. If it's brand new, seeds `carriedOver` from the most
// recent PRIOR day's `notesForTomorrow` — the single most important carry-forward.
export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  if (!date || !DATE_RE.test(date)) {
    return NextResponse.json({ error: "invalid date" }, { status: 400 });
  }

  let row = await prisma.day.findUnique({ where: { date } });

  if (!row) {
    // Find the most recent existing day before this one to carry notes forward.
    const prev = await prisma.day.findFirst({
      where: { date: { lt: date } },
      orderBy: { date: "desc" },
    });
    const carriedOver = prev?.notesForTomorrow?.trim() ? prev.notesForTomorrow : "";
    row = await prisma.day.create({ data: { date, carriedOver } });
  }

  const state = toState(row);
  return NextResponse.json({
    day: state,
    streak: await streakFor(date),
    isComplete: isComplete(state),
  });
}

// PATCH /api/day  { date, patch: { ...fields } }
// Auto-save: applies a partial update and returns the fresh day + streak.
export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const date: unknown = body?.date;
  const patch: Record<string, unknown> = body?.patch ?? {};

  if (typeof date !== "string" || !DATE_RE.test(date)) {
    return NextResponse.json({ error: "invalid date" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    if (NUMERIC.has(key)) {
      const n = Math.max(0, Math.floor(Number(value) || 0));
      data[key] = n;
    } else if (BOOLEAN.has(key)) {
      data[key] = Boolean(value);
    } else if (STRING.has(key)) {
      data[key] = String(value ?? "");
    }
    // unknown keys are silently ignored
  }

  // Upsert so a PATCH to a not-yet-created day still works.
  const row = await prisma.day.upsert({
    where: { date },
    create: { date, ...data },
    update: data,
  });

  const state = toState(row);
  return NextResponse.json({
    day: state,
    streak: await streakFor(date),
    isComplete: isComplete(state),
  });
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcStreak, isComplete, type DayState } from "@/lib/logic";

export const dynamic = "force-dynamic";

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

// GET /api/history?today=YYYY-MM-DD
// All days (newest first), each annotated with derived completion, plus the streak.
export async function GET(req: NextRequest) {
  const today =
    req.nextUrl.searchParams.get("today") ?? undefined;

  const rows = await prisma.day.findMany({ orderBy: { date: "desc" } });
  const days = rows.map(toState);

  const items = days.map((d) => ({ ...d, complete: isComplete(d) }));
  const streak = today ? calcStreak(days, today) : 0;

  return NextResponse.json({ days: items, streak });
}

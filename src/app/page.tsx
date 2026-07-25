"use client";

import Link from "next/link";
import { useDay } from "@/hooks/useDay";
import TimelineBar from "@/components/TimelineBar";
import ThemeToggle from "@/components/ThemeToggle";
import {
  TARGETS,
  doneCount,
  TOTAL_ITEMS,
  isSundayKey,
  weekdayLabel,
  longDateLabel,
  type DayState,
} from "@/lib/logic";

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="check-row">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="box" />
      <span className="lt">{label}</span>
    </label>
  );
}

function Counter({
  label,
  value,
  target,
  onChange,
}: {
  label: string;
  value: number;
  target: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="counter-row">
      <span className="c-lbl">{label}</span>
      <div className="counter-controls">
        <button
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          aria-label={`decrement ${label}`}
        >
          –
        </button>
        <span className="counter-val">
          {value >= target ? (
            <span className="hit">{value}</span>
          ) : (
            value
          )}{" "}
          / {target}
        </span>
        <button onClick={() => onChange(value + 1)} aria-label={`increment ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { dateKey, day, streak, complete, saveStatus, update } = useDay();

  if (!day) {
    return (
      <div className="wrap">
        <div className="page-loading">Loading Command Deck…</div>
      </div>
    );
  }

  const sunday = isSundayKey(dateKey);
  const done = doneCount(day);
  const set = <K extends keyof DayState>(k: K, v: DayState[K]) =>
    update({ [k]: v } as Partial<DayState>);

  return (
    <div className="wrap">
      <header>
        <div className="title-block">
          <div className="eyebrow">Command Deck</div>
          <h1>{weekdayLabel(dateKey)}</h1>
          <div className="date-sub">{longDateLabel(dateKey)}</div>
        </div>
        <div className="header-right">
          <ThemeToggle />
          <Link href="/history" className="nav-link">
            History →
          </Link>
          <div className="streak-badge">
            <div className="num">{streak}</div>
            <div className="lbl">Day Streak</div>
          </div>
        </div>
      </header>

      {day.carriedOver.trim() && (
        <div className="carry-banner">
          <div className="carry-label">↩ Carried over from yesterday</div>
          <div className="carry-text">{day.carriedOver}</div>
        </div>
      )}

      {sunday && (
        <div className="rest-banner">
          <b>Sunday — off the schedule.</b> Nothing required today. Log something
          only if you actually worked; your streak won&apos;t break.
        </div>
      )}

      <TimelineBar />

      <div className="grid-cards">
        <div className="card">
          <div className="card-head">
            <h2>CAT Study</h2>
            <span className="tag">5.5 hrs target</span>
          </div>
          <CheckRow
            label="Block 1 — 08:00–11:00 (3 hrs)"
            checked={day.cat1}
            onChange={(v) => set("cat1", v)}
          />
          <CheckRow
            label="Block 2 — 14:00–15:30 (1.5 hrs)"
            checked={day.cat2}
            onChange={(v) => set("cat2", v)}
          />
          <CheckRow
            label="Block 3 — 17:30–18:30 (1 hr)"
            checked={day.cat3}
            onChange={(v) => set("cat3", v)}
          />
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Job Search</h2>
            <span className="tag">10 + 10 target</span>
          </div>
          <Counter
            label="Applications submitted"
            value={day.apps}
            target={TARGETS.apps}
            onChange={(v) => set("apps", v)}
          />
          <Counter
            label="Hiring-side LinkedIn notes sent"
            value={day.jobmsgs}
            target={TARGETS.jobmsgs}
            onChange={(v) => set("jobmsgs", v)}
          />
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Digitalyz Growth</h2>
            <span className="tag">Sales Nav + Email</span>
          </div>
          <Counter
            label="Sales Navigator outreach sent"
            value={day.salesnav}
            target={TARGETS.salesnav}
            onChange={(v) => set("salesnav", v)}
          />
          <CheckRow
            label="Cold email queue checked / replies handled"
            checked={day.coldemail}
            onChange={(v) => set("coldemail", v)}
          />
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Skill Building</h2>
            <span className="tag">1.5–2 hrs</span>
          </div>
          <CheckRow
            label="Session completed"
            checked={day.skill}
            onChange={(v) => set("skill", v)}
          />
          <textarea
            className="note"
            placeholder="What did you focus on today? (Claude Code / PM / advanced UI-UX)"
            value={day.skillNote}
            onChange={(e) => set("skillNote", e.target.value)}
          />
        </div>

        <div className="card" style={{ gridColumn: "1 / -1" }}>
          <div className="card-head">
            <h2>Startup Ideation</h2>
            <span className="tag">Yizzy / Medical / Edtech</span>
          </div>
          <CheckRow
            label="Session completed"
            checked={day.startup}
            onChange={(v) => set("startup", v)}
          />
          <textarea
            className="note"
            placeholder="Quick capture — what moved forward today?"
            value={day.startupNote}
            onChange={(e) => set("startupNote", e.target.value)}
          />
        </div>

        <div className="card tomorrow-card" style={{ gridColumn: "1 / -1" }}>
          <div className="card-head">
            <h2>Notes for Tomorrow</h2>
            <span className="tag">carries forward →</span>
          </div>
          <textarea
            className="note"
            placeholder="Anything to carry into tomorrow — this surfaces at the top of tomorrow's deck."
            value={day.notesForTomorrow}
            onChange={(e) => set("notesForTomorrow", e.target.value)}
          />
        </div>
      </div>

      <div className="footer-bar">
        <div className="status">
          {done} / {TOTAL_ITEMS} core items done
          {"  ·  "}
          <span
            className={`save-indicator ${
              saveStatus === "saving"
                ? "saving"
                : saveStatus === "saved"
                  ? "saved"
                  : ""
            }`}
          >
            {saveStatus === "saving"
              ? "saving…"
              : saveStatus === "saved"
                ? "saved ✓"
                : saveStatus === "error"
                  ? "save failed"
                  : "auto-save on"}
          </span>
        </div>
        <div className={`badge ${complete ? "done" : "pending"}`}>
          {complete ? "Day Complete ✓" : sunday ? "Rest day" : "In progress"}
        </div>
      </div>
    </div>
  );
}

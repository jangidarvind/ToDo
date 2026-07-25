"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import {
  TARGETS,
  localDateKey,
  isSundayKey,
  shortDateLabel,
  type DayState,
} from "@/lib/logic";

type HistDay = DayState & { complete: boolean };

function Mark({ on }: { on: boolean }) {
  return <span className={`mark ${on ? "yes" : "no"}`}>{on ? "✓" : "·"}</span>;
}

function Detail({ d }: { d: HistDay }) {
  return (
    <div className="hist-detail">
      <div className="detail-block">
        <h3>CAT Study</h3>
        <div className="line">
          <Mark on={d.cat1} /> Block 1
        </div>
        <div className="line">
          <Mark on={d.cat2} /> Block 2
        </div>
        <div className="line">
          <Mark on={d.cat3} /> Block 3
        </div>
      </div>

      <div className="detail-block">
        <h3>Counters</h3>
        <div className="line">
          <span className="mark">{d.apps}/{TARGETS.apps}</span> Applications
        </div>
        <div className="line">
          <span className="mark">{d.jobmsgs}/{TARGETS.jobmsgs}</span> LinkedIn notes
        </div>
        <div className="line">
          <span className="mark">{d.salesnav}/{TARGETS.salesnav}</span> Sales Nav
        </div>
        <div className="line">
          <Mark on={d.coldemail} /> Cold email handled
        </div>
      </div>

      <div className="detail-block">
        <h3>Skill Building</h3>
        <div className="line">
          <Mark on={d.skill} /> Session done
        </div>
        {d.skillNote.trim() && <div className="detail-note">{d.skillNote}</div>}
      </div>

      <div className="detail-block">
        <h3>Startup Ideation</h3>
        <div className="line">
          <Mark on={d.startup} /> Session done
        </div>
        {d.startupNote.trim() && (
          <div className="detail-note">{d.startupNote}</div>
        )}
      </div>

      {d.notesForTomorrow.trim() && (
        <div className="detail-block" style={{ gridColumn: "1 / -1" }}>
          <h3>Notes for Tomorrow</h3>
          <div className="detail-note">{d.notesForTomorrow}</div>
        </div>
      )}
    </div>
  );
}

export default function History() {
  const [days, setDays] = useState<HistDay[] | null>(null);
  const [streak, setStreak] = useState(0);
  const [openDate, setOpenDate] = useState<string | null>(null);

  useEffect(() => {
    const today = localDateKey(new Date());
    fetch(`/api/history?today=${today}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setDays(data.days);
        setStreak(data.streak);
      })
      .catch(() => setDays([]));
  }, []);

  return (
    <div className="wrap">
      <header>
        <div className="title-block">
          <div className="eyebrow">Command Deck</div>
          <h1>History</h1>
          <div className="date-sub">Every logged day</div>
        </div>
        <div className="header-right">
          <ThemeToggle />
          <Link href="/" className="nav-link">
            ← Today
          </Link>
          <div className="streak-badge">
            <div className="num">{streak}</div>
            <div className="lbl">Day Streak</div>
          </div>
        </div>
      </header>

      {days === null ? (
        <div className="page-loading">Loading history…</div>
      ) : days.length === 0 ? (
        <div className="empty">
          No days logged yet. Head back and start executing.
        </div>
      ) : (
        <div className="history-list">
          {days.map((d) => {
            const sunday = isSundayKey(d.date);
            const open = openDate === d.date;
            const snippet =
              [d.skillNote, d.startupNote, d.notesForTomorrow]
                .map((s) => s.trim())
                .find(Boolean) ?? "";
            return (
              <div
                key={d.date}
                className="hist-row"
                onClick={() => setOpenDate(open ? null : d.date)}
              >
                <div className="hist-row-top">
                  <span className="hist-date">{shortDateLabel(d.date)}</span>
                  {d.complete ? (
                    <span className="hist-pill complete">Complete</span>
                  ) : sunday ? (
                    <span className="hist-pill sunday">Rest</span>
                  ) : (
                    <span className="hist-pill partial">Partial</span>
                  )}
                  <span className="hist-counts">
                    {d.apps}/{TARGETS.apps} apps · {d.jobmsgs}/{TARGETS.jobmsgs} notes
                    · {d.salesnav}/{TARGETS.salesnav} salesnav
                  </span>
                </div>
                {!open && snippet && (
                  <div className="hist-snippet">“{snippet}”</div>
                )}
                {open && <Detail d={d} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

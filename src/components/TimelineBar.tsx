"use client";

import { useEffect, useMemo, useState } from "react";
import { BLOCKS, DAY_START, DAY_END, blockAt, type Block } from "@/lib/blocks";

function fmtTime(hour: number): string {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  const hh = h < 10 ? "0" + h : "" + h;
  const mm = m < 10 ? "0" + m : "" + m;
  return `${hh}:${mm}`;
}

export default function TimelineBar() {
  // Live clock — re-render every 30s so the "now" marker and callout move.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);

  const hourNow = now.getHours() + now.getMinutes() / 60;
  const currentBlock = blockAt(hourNow);

  // A user can click a segment to inspect it; default view follows the clock.
  const [selected, setSelected] = useState<Block | null>(null);
  const shown = selected ?? currentBlock;

  const span = DAY_END - DAY_START;

  const legend = useMemo(() => {
    const seen = new Set<string>();
    return BLOCKS.filter((b) => {
      if (seen.has(b.label)) return false;
      seen.add(b.label);
      return true;
    });
  }, []);

  const nowPct =
    hourNow >= DAY_START && hourNow <= DAY_END
      ? ((hourNow - DAY_START) / span) * 100
      : null;

  const beforeDay = hourNow < DAY_START;
  const afterDay = hourNow > DAY_END;

  return (
    <>
      <div className="timeline">
        <div className="tl-label">Today&apos;s Block Plan</div>
        <div className="tl-track">
          {BLOCKS.map((b, i) => {
            const pct = ((b.end - b.start) / span) * 100;
            const isActive = shown === b;
            return (
              <div
                key={i}
                className={`tl-seg${isActive ? " active" : ""}`}
                style={{ width: `${pct}%`, background: b.color }}
                title={`${b.label} — ${fmtTime(b.start)}–${fmtTime(b.end)}`}
                onClick={() =>
                  setSelected((prev) => (prev === b ? null : b))
                }
              >
                {pct > 6 ? b.label : ""}
              </div>
            );
          })}
          {nowPct !== null && (
            <div className="tl-now" style={{ left: `${nowPct}%` }} />
          )}
        </div>
        <div className="tl-legend">
          {legend.map((b) => (
            <span key={b.label}>
              <i style={{ background: b.color }} />
              {b.label}
            </span>
          ))}
        </div>
      </div>

      <div className="now-callout">
        <div className="pulse" />
        <div className="now-body">
          <div className="now-eyebrow">
            {selected
              ? "Inspecting slot"
              : beforeDay
                ? "Before the block plan"
                : afterDay
                  ? "After the block plan"
                  : "Right now"}
          </div>
          <div className="now-task">
            {shown
              ? shown.task
              : beforeDay
                ? "Day starts at 08:00 — CAT Study Block 1"
                : "Schedule wrapped for today. Log what you did."}
          </div>
        </div>
        {shown && (
          <div className="now-time">
            {fmtTime(shown.start)}–{fmtTime(shown.end)}
          </div>
        )}
      </div>
    </>
  );
}

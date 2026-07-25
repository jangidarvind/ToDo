// The daily block plan that drives the timeline bar. Times are decimal hours
// (8.0 = 08:00, 15.5 = 15:30). `task` is the human-readable "right now" callout.

export type Block = {
  label: string;
  start: number;
  end: number;
  color: string;
  task: string;
};

export const BLOCKS: Block[] = [
  { label: "CAT 1", start: 8.0, end: 11.0, color: "#e2a445", task: "CAT Study — Block 1 (deep 3-hour session)" },
  { label: "Jobs", start: 11.0, end: 12.0, color: "#7fa8d9", task: "Job Search — applications + hiring-side LinkedIn notes" },
  { label: "Sales Nav", start: 12.0, end: 13.0, color: "#c98fd6", task: "Digitalyz — Sales Navigator outreach" },
  { label: "Lunch", start: 13.0, end: 14.0, color: "#3a3f49", task: "Lunch / reset" },
  { label: "CAT 2", start: 14.0, end: 15.5, color: "#e2a445", task: "CAT Study — Block 2 (1.5 hrs)" },
  { label: "Email", start: 15.5, end: 16.0, color: "#6fbfae", task: "Digitalyz — cold email queue & replies" },
  { label: "Skill", start: 16.0, end: 17.5, color: "#e28a6a", task: "Skill Building — Claude Code / PM / UI-UX" },
  { label: "CAT 3", start: 17.5, end: 18.5, color: "#e2a445", task: "CAT Study — Block 3 (final 1 hr)" },
  { label: "Dinner", start: 18.5, end: 19.5, color: "#3a3f49", task: "Dinner / break" },
  { label: "Startup", start: 19.5, end: 20.5, color: "#8fb87f", task: "Startup Ideation — Yizzy / Medical / Edtech" },
  { label: "Review", start: 20.5, end: 21.0, color: "#5a6272", task: "Daily review & notes for tomorrow" },
];

export const DAY_START = 8.0;
export const DAY_END = 21.0;

// Which block is active at a given decimal-hour, or null if outside the schedule.
export function blockAt(hour: number): Block | null {
  return BLOCKS.find((b) => hour >= b.start && hour < b.end) ?? null;
}

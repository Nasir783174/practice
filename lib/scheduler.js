// Pure functions — no storage access here, just time math.

const DAY_START = 6 * 60; // 06:00 in minutes
const DAY_END = 24 * 60; // 24:00 in minutes

export function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function toHHMM(mins) {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatHours(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// weekday index 0=Sun..6=Sat, matches JS Date.getDay()
function blocksForDay(capacityBlocks, dateObj) {
  const dow = dateObj.getDay();
  return capacityBlocks.filter((b) => b.days.includes(dow));
}

// Returns busy intervals [{start,end,label}] in minutes for a given day,
// combining fixed capacity blocks (spread as one chunk from DAY_START,
// order doesn't matter for the total-hours math) with scheduled tasks
// that already have a start/end time.
export function getBusyIntervals(dateStr, dateObj, capacityBlocks, tasksForDay) {
  const fixed = blocksForDay(capacityBlocks, dateObj);
  const fixedMinutes = fixed.reduce((sum, b) => sum + b.hours * 60, 0);

  const taskIntervals = tasksForDay
    .filter((t) => t.startTime && t.endTime && t.status !== "skipped")
    .map((t) => ({
      start: toMinutes(t.startTime),
      end: toMinutes(t.endTime),
      label: t.title,
    }));

  return { fixedMinutes, taskIntervals };
}

// Total capacity math for a day: user-set daily working hours - fixed
// blocks - already scheduled tasks. Nothing here is assumed from a 24h
// clock — `dailyCapacityMinutes` comes straight from the user's own
// Capacity setting. Pass null/undefined when the user hasn't set one yet;
// callers should treat a null result as "not configured" rather than 0.
export function calculateCapacity(dateStr, dateObj, capacityBlocks, tasksForDay, dailyCapacityMinutes) {
  const { fixedMinutes, taskIntervals } = getBusyIntervals(
    dateStr,
    dateObj,
    capacityBlocks,
    tasksForDay
  );
  const scheduledMinutes = taskIntervals.reduce(
    (sum, t) => sum + (t.end - t.start),
    0
  );
  const usedMinutes = fixedMinutes + scheduledMinutes;
  const configured = dailyCapacityMinutes != null;
  const totalMinutes = configured ? dailyCapacityMinutes : null;
  const freeMinutes = configured ? Math.max(0, totalMinutes - usedMinutes) : null;
  return {
    configured,
    totalMinutes,
    fixedMinutes,
    scheduledMinutes,
    freeMinutes,
    usedMinutes,
  };
}

// Checks whether a proposed [start,end) overlaps any existing task on that day
export function detectConflict(startTime, endTime, tasksForDay, ignoreTaskId) {
  const s = toMinutes(startTime);
  const e = toMinutes(endTime);
  for (const t of tasksForDay) {
    if (!t.startTime || !t.endTime) continue;
    if (t.id === ignoreTaskId) continue;
    if (t.status === "skipped") continue;
    const ts = toMinutes(t.startTime);
    const te = toMinutes(t.endTime);
    if (s < te && ts < e) {
      const overlapStart = Math.max(s, ts);
      const overlapEnd = Math.min(e, te);
      return {
        conflict: true,
        withTask: t,
        overlapStart: toHHMM(overlapStart),
        overlapEnd: toHHMM(overlapEnd),
      };
    }
  }
  return { conflict: false };
}

// Finds the best available slot of `durationMinutes` on a given day,
// scanning from DAY_START to DAY_END in 15-min steps, skipping fixed
// blocks (assumed to sit at natural times isn't tracked — we treat fixed
// blocks as consuming total hours, and additionally avoid task overlaps).
// Fixed blocks with explicit start/end (optional) are respected precisely;
// blocks without one are treated as floating hours already removed from total.
export function suggestSlot(dateObj, capacityBlocks, tasksForDay, durationMinutes) {
  const dow = dateObj.getDay();
  const timedBlocks = blocksForDay(capacityBlocks, dateObj)
    .filter((b) => b.startTime && b.endTime)
    .map((b) => ({ start: toMinutes(b.startTime), end: toMinutes(b.endTime), label: b.name }));

  const taskBlocks = tasksForDay
    .filter((t) => t.startTime && t.endTime && t.status !== "skipped")
    .map((t) => ({ start: toMinutes(t.startTime), end: toMinutes(t.endTime), label: t.title }));

  const busy = [...timedBlocks, ...taskBlocks].sort((a, b) => a.start - b.start);

  let cursor = DAY_START;
  for (const b of busy) {
    if (b.start - cursor >= durationMinutes) {
      return { found: true, start: toHHMM(cursor), end: toHHMM(cursor + durationMinutes) };
    }
    cursor = Math.max(cursor, b.end);
  }
  if (DAY_END - cursor >= durationMinutes) {
    return { found: true, start: toHHMM(cursor), end: toHHMM(cursor + durationMinutes) };
  }
  return { found: false };
}

export function dateToStr(d) {
  // Use local date parts, not toISOString() (which is UTC and shifts the
  // date backward for any timezone ahead of UTC, e.g. Dhaka/UTC+6 between
  // midnight and 6am local time would otherwise show "yesterday").
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function startOfWeek(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day; // week starts Monday
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function weekDates(d) {
  const start = startOfWeek(d);
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    return dt;
  });
}

// ---------- Month grid (calendar / monthly planning) ----------

export function startOfMonth(d) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function monthLabel(d) {
  return d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

// Always 42 cells (6 full Monday-start weeks) so every month's layout is
// covered without the grid reflowing height month to month.
export function monthGridDates(d) {
  const gridStart = startOfWeek(startOfMonth(d));
  return Array.from({ length: 42 }, (_, i) => {
    const dt = new Date(gridStart);
    dt.setDate(gridStart.getDate() + i);
    return dt;
  });
}

// ---------- Auto-scheduling ----------

// Places a batch of not-yet-scheduled tasks into free slots over the next
// `lookaheadDays`, using the same slot-finding logic as the single-task
// suggestion. Doesn't mutate anything — returns placements the caller
// applies (see AppDataContext.applyTaskPlacements). Tasks that don't fit
// anywhere in the window come back with day: null so the UI can flag them.
export function autoScheduleTasks(tasksToPlace, scheduledTasks, capacityBlocks, startDateObj, lookaheadDays = 14) {
  const byDay = {};
  scheduledTasks.forEach((t) => {
    if (t.day && t.startTime && t.endTime && t.status !== "skipped") {
      byDay[t.day] = byDay[t.day] || [];
      byDay[t.day].push(t);
    }
  });

  const placements = [];

  for (const task of tasksToPlace) {
    const duration = task.estimatedMinutes && task.estimatedMinutes > 0 ? task.estimatedMinutes : 60;
    let placed = false;
    for (let i = 0; i < lookaheadDays; i++) {
      const d = new Date(startDateObj);
      d.setDate(d.getDate() + i);
      const dStr = dateToStr(d);
      const dayTasks = byDay[dStr] || [];
      const suggestion = suggestSlot(d, capacityBlocks, dayTasks, duration);
      if (suggestion.found) {
        placements.push({ taskId: task.id, day: dStr, startTime: suggestion.start, endTime: suggestion.end });
        byDay[dStr] = [...dayTasks, { startTime: suggestion.start, endTime: suggestion.end, title: task.title, status: "pending" }];
        placed = true;
        break;
      }
    }
    if (!placed) {
      placements.push({ taskId: task.id, day: null, startTime: null, endTime: null });
    }
  }

  return placements;
}

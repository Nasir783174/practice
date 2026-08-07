"use client";

// Two/three-dropdown time picker: hour (1-12), minute (:00/:15/:30/:45), AM/PM.
// Works with 24hr "HH:mm" strings on the outside so it plugs straight into
// the rest of the app (scheduler.js, dataService, etc.) without any changes.

const MINUTE_STEPS = [0, 15, 30, 45];

function to12(hhmm) {
  if (!hhmm) return { h12: 9, m: 0, ampm: "AM" };
  const [H, M] = hhmm.split(":").map(Number);
  const ampm = H >= 12 ? "PM" : "AM";
  let h12 = H % 12;
  if (h12 === 0) h12 = 12;
  return { h12, m: M, ampm };
}

function to24(h12, m, ampm) {
  let H = h12 % 12;
  if (ampm === "PM") H += 12;
  return `${String(H).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const selectClass =
  "bg-panel-raised border border-hairline rounded-md px-2 py-2 text-[13px] text-text font-mono-num outline-none focus:border-brass appearance-none cursor-pointer";

export default function TimePicker({ label, value, onChange, error }) {
  const { h12, m, ampm } = to12(value);

  const set = (nh, nm, nampm) => onChange(to24(nh, nm, nampm));

  return (
    <div>
      <label className="block text-[11px] uppercase tracking-wider text-text-faint mb-1.5">
        {label}
      </label>
      <div className={`flex items-center gap-1 ${error ? "[&_select]:border-stop/60" : ""}`}>
        <select
          aria-label={`${label} hour`}
          value={h12}
          onChange={(e) => set(Number(e.target.value), m, ampm)}
          className={selectClass}
        >
          {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
        <span className="text-text-faint text-[13px]">:</span>
        <select
          aria-label={`${label} minute`}
          value={m}
          onChange={(e) => set(h12, Number(e.target.value), ampm)}
          className={selectClass}
        >
          {MINUTE_STEPS.map((mm) => (
            <option key={mm} value={mm}>
              {String(mm).padStart(2, "0")}
            </option>
          ))}
        </select>
        <select
          aria-label={`${label} AM/PM`}
          value={ampm}
          onChange={(e) => set(h12, m, e.target.value)}
          className={selectClass}
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  );
}

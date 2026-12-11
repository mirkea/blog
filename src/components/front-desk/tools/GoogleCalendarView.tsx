import type { BookingRow, IndustryDemoConfig } from "../../../data/front-desk/types";
import { STATUS_META } from "../status";

interface Props {
  config: IndustryDemoConfig["calendar"];
  rows: BookingRow[];
  flashRowId: string | null;
}

const ROW_HEIGHT = 44;

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => Number.parseInt(n, 10));
  if (Number.isNaN(h)) return 0;
  return h * 60 + (Number.isNaN(m) ? 0 : m);
}

export default function GoogleCalendarView({ config, rows, flashRowId }: Props) {
  const scheduled = rows.filter((r) => r.dayIndex !== null && r.time);
  const waitlistCount = rows.filter((r) => r.dayIndex === null).length;

  const firstMin = parseMinutes(config.hours[0] || "09:00");
  const secondMin = parseMinutes(config.hours[1] || "11:00");
  const stepMin = Math.max(60, secondMin - firstMin);
  const totalHeight = config.hours.length * ROW_HEIGHT;

  return (
    <div className="fd-tool-surface fd-gcal">
      <div className="fd-gcal-head">
        <div className="fd-gcal-brand">
          <span className="fd-gcal-ico" aria-hidden="true">
            14
          </span>
          <div>
            <b>{config.title}</b>
            <small>{config.weekLabel}</small>
          </div>
        </div>
        <div className="fd-gcal-meta">
          <span className="fd-gcal-chip">Saptamana</span>
          {waitlistCount > 0 && (
            <span className="fd-gcal-wait">+{waitlistCount} asteptare</span>
          )}
        </div>
      </div>

      <div className="fd-gcal-grid-wrap">
        <div className="fd-gcal-days">
          <div className="fd-gcal-time-col" />
          {config.days.map((day, idx) => (
            <div key={day.short} className="fd-gcal-day-head">
              <span>{day.short}</span>
              <b className={idx === 3 ? "is-today" : undefined}>{day.num}</b>
            </div>
          ))}
        </div>

        <div className="fd-gcal-body">
          <div className="fd-gcal-hours">
            {config.hours.map((h) => (
              <div
                key={h}
                className="fd-gcal-hour-label"
                style={{ height: `${ROW_HEIGHT}px` }}
              >
                {h}
              </div>
            ))}
          </div>

          <div className="fd-gcal-cols">
            {config.days.map((day, dayIdx) => {
              const dayEvents = scheduled.filter((r) => r.dayIndex === dayIdx);
              return (
                <div
                  key={day.short}
                  className="fd-gcal-col"
                  style={{ height: `${totalHeight}px` }}
                >
                  {config.hours.map((h) => (
                    <div
                      key={h}
                      className="fd-gcal-slot-line"
                      style={{ height: `${ROW_HEIGHT}px` }}
                    />
                  ))}
                  {dayEvents.map((ev) => {
                    const st = STATUS_META[ev.status];
                    const isFlash = ev.id === flashRowId;
                    const evMin = parseMinutes(ev.time);
                    const rawTop = ((evMin - firstMin) / stepMin) * ROW_HEIGHT;
                    const blockH = Math.max(
                      40,
                      Math.min(
                        totalHeight - 6,
                        Math.round((ev.durationMin / stepMin) * ROW_HEIGHT),
                      ),
                    );
                    const top = Math.max(
                      2,
                      Math.min(totalHeight - blockH - 2, Math.round(rawTop)),
                    );

                    return (
                      <div
                        key={ev.id}
                        className={`fd-gcal-ev fd-gcal-ev-${st.tone} ${isFlash ? "fd-ev-flash" : ""}`}
                        style={{ top: `${top}px`, minHeight: `${blockH}px` }}
                      >
                        <span className="fd-gcal-ev-time">{ev.time}</span>
                        <b className="fd-gcal-ev-title">{ev.client}</b>
                        <span className="fd-gcal-ev-sub">{ev.service}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

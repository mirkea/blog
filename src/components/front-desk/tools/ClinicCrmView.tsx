import type { BookingRow, IndustryDemoConfig } from "../../../data/front-desk/types";
import { STATUS_META } from "../status";

interface Props {
  config: IndustryDemoConfig["crm"];
  rows: BookingRow[];
  flashRowId: string | null;
}

export default function ClinicCrmView({ config, rows, flashRowId }: Props) {
  return (
    <div className="fd-tool-surface fd-crm fd-crm-clinic">
      <div className="fd-crm-head">
        <div className="fd-crm-title">
          <span className="fd-crm-badge" style={{ background: config.accent }}>
            iS
          </span>
          <div>
            <b>{config.appName}</b>
            <small>{config.subtitle}</small>
          </div>
        </div>
        <span className="fd-crm-pill">{config.badge}</span>
      </div>

      <div className="fd-table-scroll">
        <table className="fd-crm-table fd-crm-clinic-table">
          <thead>
            <tr>
              {config.columns.map((col, idx) => (
                <th
                  key={col}
                  className={idx === 2 || idx === 3 ? "fd-crm-hide-sm" : undefined}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const st = STATUS_META[row.status];
              const isFlash = row.id === flashRowId;
              return (
                <tr key={row.id} className={isFlash ? "fd-flash" : undefined}>
                  <td>
                    <div className="fd-crm-main">{row.crm.col1}</div>
                    <div className="fd-crm-sub">
                      {row.date}
                      {row.time ? ` · ${row.time}` : ""}
                    </div>
                  </td>
                  <td>
                    <div className="fd-crm-proc">{row.crm.col2}</div>
                    <div className="fd-crm-mobile-meta">
                      {row.crm.col3} · {row.crm.col4}
                    </div>
                  </td>
                  <td className="fd-crm-hide-sm">{row.crm.col3}</td>
                  <td className="fd-crm-hide-sm">
                    <span className="fd-crm-tag">{row.crm.col4}</span>
                  </td>
                  <td>
                    <span className={`fd-st fd-st-${st.tone}`}>{st.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import type { BookingRow, IndustryDemoConfig } from "../../../data/front-desk/types";
import { STATUS_META } from "../status";

interface Props {
  config: IndustryDemoConfig["crm"];
  rows: BookingRow[];
  flashRowId: string | null;
}

export default function AutoCrmView({ config, rows, flashRowId }: Props) {
  return (
    <div className="fd-tool-surface fd-crm fd-crm-auto">
      <div className="fd-crm-head">
        <div className="fd-crm-title">
          <span className="fd-crm-badge" style={{ background: config.accent }}>
            CS
          </span>
          <div>
            <b>{config.appName}</b>
            <small>{config.subtitle}</small>
          </div>
        </div>
        <span className="fd-crm-pill">{config.badge}</span>
      </div>

      <div className="fd-table-scroll">
        <table className="fd-crm-table">
          <thead>
            <tr>
              {config.columns.map((col) => (
                <th key={col}>{col}</th>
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
                      {row.client} · {row.date}
                      {row.time ? `, ${row.time}` : ""}
                    </div>
                  </td>
                  <td>
                    <span className="fd-plate">{row.crm.col2}</span>
                  </td>
                  <td>{row.crm.col3}</td>
                  <td>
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

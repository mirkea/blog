import type { BookingRow, IndustryDemoConfig } from "../../../data/front-desk/types";
import { STATUS_META } from "../status";

interface Props {
  config: IndustryDemoConfig["sheets"];
  rows: BookingRow[];
  flashRowId: string | null;
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export default function GoogleSheetsView({ config, rows, flashRowId }: Props) {
  return (
    <div className="fd-tool-surface fd-sheets">
      <div className="fd-gs-bar">
        <span className="fd-gs-logo" aria-hidden="true">
          <i />
        </span>
        <div className="fd-gs-doc">
          <b>{config.docTitle}</b>
          <small>File &nbsp; Edit &nbsp; View &nbsp; Insert &nbsp; Format &nbsp; Data</small>
        </div>
        <span className="fd-gs-share">Share</span>
      </div>

      <div className="fd-gs-fx">
        <span className="fd-gs-cell">A1</span>
        <span className="fd-gs-fxi">fx</span>
        <span className="fd-gs-sync">Sincronizat live din WhatsApp</span>
      </div>

      <div className="fd-table-scroll">
        <table className="fd-gs-table">
          <thead>
            <tr className="fd-gs-letters">
              <th className="fd-rn" />
              {LETTERS.map((letter) => (
                <th key={letter}>{letter}</th>
              ))}
            </tr>
            <tr className="fd-gs-head">
              <th className="fd-rn">1</th>
              {config.columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const st = STATUS_META[row.status];
              const isFlash = row.id === flashRowId;
              return (
                <tr key={row.id} className={isFlash ? "fd-flash" : undefined}>
                  <td className="fd-rn">{idx + 2}</td>
                  <td>{row.date}</td>
                  <td className="tabular-nums">{row.time || "-"}</td>
                  <td className="font-medium text-[#202124]">{row.client}</td>
                  <td>{row.service}</td>
                  <td>{row.source || "-"}</td>
                  <td>
                    <span className={`fd-st fd-st-${st.tone}`}>{st.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="fd-gs-tabs">
        <span className="fd-gs-plus">+</span>
        <span className="fd-gs-sheet">{config.tabName}</span>
        <span className="fd-gs-sheet-muted">Lista asteptare</span>
      </div>
    </div>
  );
}

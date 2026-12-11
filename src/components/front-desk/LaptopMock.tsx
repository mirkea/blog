import type {
  BookingRow,
  IndustryDemoConfig,
  ToolTabKey,
} from "../../data/front-desk/types";
import AutoCrmView from "./tools/AutoCrmView";
import ClinicCrmView from "./tools/ClinicCrmView";
import GoogleCalendarView from "./tools/GoogleCalendarView";
import GoogleSheetsView from "./tools/GoogleSheetsView";
import SalonCrmView from "./tools/SalonCrmView";

interface Props {
  config: IndustryDemoConfig;
  activeTool: ToolTabKey;
  onSelectTool: (tool: ToolTabKey) => void;
  rows: BookingRow[];
  flashRowId: string | null;
  highlighted: boolean;
}

export default function LaptopMock({
  config,
  activeTool,
  onSelectTool,
  rows,
  flashRowId,
  highlighted,
}: Props) {
  const activeUrl =
    activeTool === "sheets"
      ? "docs.google.com/spreadsheets"
      : activeTool === "calendar"
        ? "calendar.google.com"
        : config.crm.url;

  const crmSplit: [string, string, string] =
    config.key === "clinici"
      ? ["iStoma", " / ", "CRM"]
      : config.key === "saloane"
        ? ["Mero", " / ", "Fresha"]
        : ["Board", " ", "Atelier"];

  return (
    <div className={`fd-laptop ${highlighted ? "is-on" : ""}`}>
      <div className="fd-laptop-screen">
        {/* Mobile-only subtle tablet front camera */}
        <div className="fd-tablet-top" aria-hidden="true">
          <span className="fd-tablet-cam" />
        </div>

        <div className="fd-laptop-chrome">
          <div className="fd-laptop-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="fd-laptop-label">Datele tale ajung in uneltele tale</span>
          <span className="fd-laptop-url">{activeUrl}</span>
        </div>

        <div className="fd-tool-tabs" role="tablist" aria-label="Uneltele conectate">
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === "sheets"}
            className="fd-tool-tab"
            onClick={() => onSelectTool("sheets")}
          >
            <span className="fd-tool-ico" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="2" width="18" height="20" rx="3" fill="#0F9D58" />
                <path
                  d="M7 9.5h10M7 13.5h10M7 17.5h10M11.5 9.5v8"
                  stroke="#fff"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path d="M15 2l6 6h-4.5A1.5 1.5 0 0 1 15 6.5V2z" fill="#87CEAC" />
              </svg>
            </span>
            <span className="fd-tool-name">
              <span className="fd-tool-l1">Google</span>
              <span className="fd-tool-sep"> </span>
              <span className="fd-tool-l2">Sheets</span>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === "calendar"}
            className="fd-tool-tab"
            onClick={() => onSelectTool("calendar")}
          >
            <span className="fd-tool-ico" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="2.5" y="3" width="19" height="18.5" rx="3.5" fill="#fff" stroke="#1A73E8" strokeWidth="1.8" />
                <path d="M2.5 8.5h19" stroke="#1A73E8" strokeWidth="1.8" />
                <path d="M2.5 6.5A3.5 3.5 0 0 1 6 3h12a3.5 3.5 0 0 1 3.5 3.5V8.5h-19V6.5z" fill="#1A73E8" />
                <path d="M17.5 17.5h4v1a3 3 0 0 1-3 3h-1v-4z" fill="#EA4335" />
                <path d="M2.5 17.5h4v4h-1a3 3 0 0 1-3-3v-1z" fill="#34A853" />
                <text
                  x="12"
                  y="17.2"
                  textAnchor="middle"
                  fill="#1A73E8"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="Inter, -apple-system, sans-serif"
                >
                  14
                </text>
              </svg>
            </span>
            <span className="fd-tool-name">
              <span className="fd-tool-l1">Google</span>
              <span className="fd-tool-sep"> </span>
              <span className="fd-tool-l2">Calendar</span>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === "crm"}
            className="fd-tool-tab"
            onClick={() => onSelectTool("crm")}
          >
            <span className="fd-tool-ico" aria-hidden="true">
              {config.key === "clinici" && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="20" height="20" rx="5" fill={config.crm.accent} />
                  <text
                    x="12"
                    y="15.5"
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="Inter, -apple-system, sans-serif"
                  >
                    iS
                  </text>
                </svg>
              )}
              {config.key === "saloane" && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="20" height="20" rx="5" fill={config.crm.accent} />
                  <path
                    d="M7 16.5V8l5 5.2L17 8v8.5"
                    stroke="#fff"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              {config.key === "auto" && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="2" width="20" height="20" rx="5" fill={config.crm.accent} />
                  <rect x="5.5" y="6" width="3.5" height="11" rx="1.2" fill="#fff" />
                  <rect x="10.25" y="6" width="3.5" height="7.5" rx="1.2" fill="#fff" opacity="0.85" />
                  <rect x="15" y="6" width="3.5" height="12" rx="1.2" fill="#fff" opacity="0.7" />
                </svg>
              )}
            </span>
            <span className="fd-tool-name">
              <span className="fd-tool-l1">{crmSplit[0]}</span>
              <span className="fd-tool-sep">{crmSplit[1]}</span>
              <span className="fd-tool-l2">{crmSplit[2]}</span>
            </span>
          </button>
        </div>

        <div className="fd-laptop-body">
          {activeTool === "sheets" && (
            <GoogleSheetsView
              config={config.sheets}
              rows={rows}
              flashRowId={flashRowId}
            />
          )}
          {activeTool === "calendar" && (
            <GoogleCalendarView
              config={config.calendar}
              rows={rows}
              flashRowId={flashRowId}
            />
          )}
          {activeTool === "crm" && config.key === "clinici" && (
            <ClinicCrmView config={config.crm} rows={rows} flashRowId={flashRowId} />
          )}
          {activeTool === "crm" && config.key === "saloane" && (
            <SalonCrmView config={config.crm} rows={rows} flashRowId={flashRowId} />
          )}
          {activeTool === "crm" && config.key === "auto" && (
            <AutoCrmView config={config.crm} rows={rows} flashRowId={flashRowId} />
          )}
        </div>

        {/* Mobile-only tablet home indicator bar */}
        <div className="fd-tablet-bottom" aria-hidden="true">
          <span className="fd-tablet-home" />
        </div>
      </div>
      <div className="fd-laptop-base" aria-hidden="true" />
    </div>
  );
}

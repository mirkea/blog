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
            <span className="fd-tool-dot" style={{ background: "#0F9D58" }} />
            <span className="fd-tool-name">Google Sheets</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === "calendar"}
            className="fd-tool-tab"
            onClick={() => onSelectTool("calendar")}
          >
            <span className="fd-tool-dot" style={{ background: "#1A73E8" }} />
            <span className="fd-tool-name">Google Calendar</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === "crm"}
            className="fd-tool-tab"
            onClick={() => onSelectTool("crm")}
          >
            <span className="fd-tool-dot" style={{ background: config.crm.accent }} />
            <span className="fd-tool-name">{config.crm.tabLabel}</span>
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

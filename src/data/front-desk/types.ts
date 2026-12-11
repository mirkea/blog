export type IndustryKey = "clinici" | "saloane" | "auto";

export type ToolTabKey = "sheets" | "calendar" | "crm";

export type BookingStatus =
  | "booked"
  | "confirmed"
  | "moved"
  | "waitlist"
  | "offered"
  | "followup"
  | "done";

export interface BookingRow {
  id: string;
  /** Short Romanian date label, e.g. "Joi 14 mai" or "Lista asteptare" */
  date: string;
  /** 0 = Lun, 1 = Mar, 2 = Mie, 3 = Joi, 4 = Vin, 5 = Sam; null for waitlist */
  dayIndex: number | null;
  /** 24h time string "16:00", or "" for waitlist */
  time: string;
  /** Duration in minutes for calendar block sizing */
  durationMin: number;
  client: string;
  service: string;
  source: string;
  status: BookingStatus;
  /** Extra domain-specific fields rendered in Tab 3 (niche CRM) */
  crm: {
    col1: string;
    col2: string;
    col3: string;
    col4: string;
    note?: string;
  };
}

export interface ListSection {
  title?: string;
  items: string[];
}

export interface ListPickerConfig {
  buttonLabel: string;
  title: string;
  sections: ListSection[];
  pick: [number, number];
  replyText?: string;
}

export type ChatStep =
  | {
      t: "day";
      text: string;
    }
  | {
      t: "log";
      ai?: boolean;
      read?: boolean;
      connLabel?: string;
      text: string;
    }
  | {
      t: "type";
      text: string;
      clock?: string;
    }
  | {
      t: "me";
      text: string;
      clock?: string;
      quote?: string;
    }
  | {
      t: "out";
      text: string;
      clock?: string;
      footer?: string;
      connLabel?: string;
      btns?: string[];
      pick?: number | null;
      split?: boolean;
      flow?: string;
      list?: ListPickerConfig;
      cta?: string;
      ctaToast?: string;
      kind?: "text" | "loc" | "doc";
      docName?: string;
      docSize?: string;
      openPdf?: boolean;
    }
  | {
      t: "sync";
      action: "add" | "update" | "move";
      rowId: string;
      patch?: Partial<BookingRow> & { crm?: Partial<BookingRow["crm"]> };
      toast?: string;
      connLabel?: string;
    }
  | {
      t: "switchTool";
      tool: ToolTabKey;
      caption?: string;
    }
  | {
      t: "wait";
      ms: number;
    };

export interface SceneConfig {
  key: string;
  tabLabel: string;
  title: string;
  clock: string;
  initialRows: string[];
  rowOverrides?: Record<
    string,
    Partial<BookingRow> & { crm?: Partial<BookingRow["crm"]> }
  >;
  chatHeaderName?: string;
  chatHeaderSub?: string;
  isOwnerChat?: boolean;
  waCardTitle?: string;
  waCardSub?: string;
  cInLabel?: string;
  steps: ChatStep[];
}

export interface ReportKpi {
  value: string;
  label: string;
  sub?: string;
}

export interface ReportBar {
  label: string;
  value: number;
  display?: string;
}

export interface MonthlyReportConfig {
  fileName: string;
  fileSize: string;
  title: string;
  period: string;
  kpisPage1: ReportKpi[];
  funnelTitle: string;
  funnelBars: ReportBar[];
  sourcesTitle: string;
  sourcesBars: ReportBar[];
  kpisPage2Title: string;
  kpisPage2: ReportKpi[];
  notesTitle: string;
  notes: string[];
}

export interface FlowBookingConfig {
  title: string;
  serviceLabel: string;
  serviceValue: string;
  providerLabel: string;
  providerValue: string;
  extraFieldLabel?: string;
  extraFieldValue?: string;
  dayLabel: string;
  days: string[];
  defaultDayIdx: number;
  timeLabel: string;
  times: string[];
  defaultTimeIdx: number;
  confirmLabel: string;
  replyPrefix: string;
}

export interface TrustPillar {
  icon: "message" | "layers" | "shield";
  title: string;
  text: string;
}

export interface IndustryDemoConfig {
  key: IndustryKey;
  slug: string;
  pageTitle: string;
  pageDescription: string;
  nichePill: string;
  heroTitleA: string;
  heroTitleB: string;
  heroLead: string;
  /** Natural Romanian name shown on the dark middle node and Scene 6 header */
  assistantName: string;
  assistantSub: string;
  /** Default laptop tab opened on load */
  defaultTool: ToolTabKey;
  business: {
    name: string;
    shortName: string;
    initials: string;
    tagline: string;
    locationTitle: string;
    locationAddress: string;
    avatarBg: string;
  };
  pillars: [TrustPillar, TrustPillar, TrustPillar];
  ctaToolsPrompt: string;
  whatsappCtaText: string;
  whatsappPrefill: string;
  emailSubject: string;
  emailBody: string;
  sheets: {
    docTitle: string;
    tabName: string;
    columns: [string, string, string, string, string, string];
  };
  calendar: {
    title: string;
    weekLabel: string;
    days: { short: string; num: string }[];
    hours: string[];
  };
  crm: {
    tabLabel: string;
    appName: string;
    url: string;
    subtitle: string;
    badge: string;
    accent: string;
    columns: [string, string, string, string, string];
  };
  flowBooking: FlowBookingConfig;
  report: MonthlyReportConfig;
  baseRows: Record<string, BookingRow>;
  scenes: SceneConfig[];
}

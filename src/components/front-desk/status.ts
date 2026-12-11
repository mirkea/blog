import type { BookingStatus } from "../../data/front-desk/types";

export const STATUS_META: Record<
  BookingStatus,
  { label: string; tone: "ok" | "info" | "warn" | "muted" }
> = {
  booked: { label: "Programat", tone: "info" },
  confirmed: { label: "Confirmat", tone: "ok" },
  moved: { label: "Mutat", tone: "warn" },
  waitlist: { label: "Asteptare", tone: "muted" },
  offered: { label: "Loc oferit", tone: "warn" },
  followup: { label: "Follow-up", tone: "warn" },
  done: { label: "Finalizat", tone: "ok" },
};

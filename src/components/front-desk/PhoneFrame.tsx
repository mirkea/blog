import { useEffect, useRef, useState } from "react";
import type {
  IndustryDemoConfig,
  ListPickerConfig,
  SceneConfig,
} from "../../data/front-desk/types";

export interface RenderedMessage {
  id: string;
  kind: "day" | "me" | "out";
  text?: string;
  clock?: string;
  quote?: string;
  footer?: string;
  btns?: string[];
  pick?: number | null;
  split?: boolean;
  flow?: string;
  list?: ListPickerConfig;
  cta?: string;
  ctaToast?: string;
  outKind?: "text" | "loc" | "doc";
  docName?: string;
  docSize?: string;
  openPdf?: boolean;
  resolved?: boolean;
}

export type ActiveOverlay =
  | { type: "none" }
  | { type: "flow" }
  | { type: "list"; list: ListPickerConfig }
  | { type: "pdf" };

interface Props {
  config: IndustryDemoConfig;
  scene: SceneConfig;
  clock: string;
  messages: RenderedMessage[];
  botTyping: boolean;
  composerText: string;
  toastText: string | null;
  overlay: ActiveOverlay;
  waitingMsgId: string | null;
  onActionTap: (msgId: string, actionType: "btn" | "flow" | "list" | "cta" | "pdf", btnIndex?: number) => void;
  onFlowConfirm: (summaryText: string) => void;
  onListConfirm: (selectedLabel: string) => void;
  onCloseOverlay: () => void;
  onPdfClose: () => void;
}

export default function PhoneFrame({
  config,
  scene,
  clock,
  messages,
  botTyping,
  composerText,
  toastText,
  overlay,
  waitingMsgId,
  onActionTap,
  onFlowConfirm,
  onListConfirm,
  onCloseOverlay,
  onPdfClose,
}: Props) {
  const chatRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const pdfBodyRef = useRef<HTMLDivElement>(null);

  const [flowDay, setFlowDay] = useState(config.flowBooking.defaultDayIdx);
  const [flowTime, setFlowTime] = useState(config.flowBooking.defaultTimeIdx);
  const [listSelection, setListSelection] = useState<[number, number]>([0, 0]);
  const [shakeId, setShakeId] = useState<string | null>(null);

  // Sync defaults when overlays open
  useEffect(() => {
    if (overlay.type === "flow") {
      setFlowDay(config.flowBooking.defaultDayIdx);
      setFlowTime(config.flowBooking.defaultTimeIdx);
    } else if (overlay.type === "list") {
      setListSelection(overlay.list.pick);
    }
  }, [overlay, config.flowBooking.defaultDayIdx, config.flowBooking.defaultTimeIdx]);

  // Auto-scroll chat to bottom whenever messages or typing indicator update
  useEffect(() => {
    const el = chatRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTop = el.scrollHeight;
    });
  }, [messages, botTyping]);

  // Keep wheel scrolling contained inside the phone screen
  useEffect(() => {
    const phone = phoneRef.current;
    if (!phone) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const scrollBox =
        phone.querySelector<HTMLElement>(".fd-pdf-body") ||
        phone.querySelector<HTMLElement>(".fd-sheet-body") ||
        chatRef.current;
      if (!scrollBox) return;
      const canScroll = scrollBox.scrollHeight > scrollBox.clientHeight + 2;
      if (!canScroll) return;
      e.preventDefault();
      const dy =
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? scrollBox.clientHeight : 1);
      scrollBox.scrollBy({ top: dy, behavior: "instant" });
    };
    phone.addEventListener("wheel", onWheel, { passive: false });
    return () => phone.removeEventListener("wheel", onWheel);
  }, []);

  const headerName = scene.chatHeaderName || config.business.name;
  const headerSub = scene.chatHeaderSub || "Cont Business";

  const triggerShake = (msgId: string) => {
    setShakeId(msgId);
    window.setTimeout(() => setShakeId(null), 320);
  };

  const renderButtons = (msg: RenderedMessage, split: boolean) => {
    if (!msg.btns) return null;
    const isWaiting = waitingMsgId === msg.id && !msg.resolved;
    const content = msg.btns.map((label, idx) => {
      const isTarget = isWaiting && msg.pick === idx;
      const isDisabled = msg.resolved || (isWaiting && msg.pick === null);
      return (
        <button
          key={label}
          type="button"
          disabled={isDisabled}
          className={`fd-qbtn ${isTarget ? "fd-tap" : ""} ${
            isTarget && shakeId === msg.id ? "fd-shake" : ""
          }`}
          onClick={() => {
            if (!isWaiting) return;
            if (msg.pick === idx) {
              onActionTap(msg.id, "btn", idx);
            } else {
              triggerShake(msg.id);
            }
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z"
            />
          </svg>
          <span>{label}</span>
        </button>
      );
    });
    return split ? (
      <div className="fd-split">{content}</div>
    ) : (
      <div className="fd-qbtns">{content}</div>
    );
  };

  const maxFunnel = Math.max(...config.report.funnelBars.map((b) => b.value), 1);
  const maxSource = Math.max(...config.report.sourcesBars.map((b) => b.value), 1);

  return (
    <div className="fd-phone" ref={phoneRef}>
      <div className="fd-screen">
        <div className="fd-status">
          <span className="tabular-nums">{clock}</span>
          <span className="fd-status-notch" aria-hidden="true" />
          <span className="fd-status-right" aria-hidden="true">
            5G
            <span className="fd-battery">
              <i />
            </span>
          </span>
        </div>

        <div className="fd-wa-head">
          <span className="fd-wa-back" aria-hidden="true">
            ‹
          </span>
          <div
            className="fd-wa-avatar"
            style={{
              background: scene.isOwnerChat ? "#1D1D1F" : config.business.avatarBg,
            }}
            aria-hidden="true"
          >
            {scene.isOwnerChat ? "AI" : config.business.initials}
          </div>
          <div className="fd-wa-who">
            <div className="fd-wa-name">
              <span>{headerName}</span>
              <svg
                className="fd-verified"
                viewBox="0 0 24 24"
                aria-label="Cont verificat"
              >
                <circle cx="12" cy="12" r="11" fill="#00A884" />
                <path
                  fill="#fff"
                  d="M10.3 16.2l-3.7-3.7 1.4-1.4 2.3 2.3 5.6-5.6 1.4 1.4z"
                />
              </svg>
            </div>
            <div className="fd-wa-sub">{headerSub}</div>
          </div>
          <div className="fd-wa-icons" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M17 10.5V7a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-3.5l4 4v-11z"
              />
            </svg>
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"
              />
            </svg>
          </div>
        </div>

        <div className="fd-chat" ref={chatRef}>
          {messages.map((msg) => {
            if (msg.kind === "day") {
              return (
                <div key={msg.id} className="fd-day">
                  {msg.text}
                </div>
              );
            }

            if (msg.kind === "me") {
              return (
                <div key={msg.id} className="fd-msg fd-me">
                  <div className="fd-bubble">
                    {msg.quote && (
                      <div className="fd-quote">
                        <b>{headerName}</b>
                        <span>{msg.quote}</span>
                      </div>
                    )}
                    <div>{msg.text}</div>
                    <div className="fd-meta">
                      <span>{msg.clock}</span>
                      <span className="fd-ticks">✓✓</span>
                    </div>
                  </div>
                </div>
              );
            }

            const isWaiting = waitingMsgId === msg.id && !msg.resolved;
            const hasSplit = Boolean(msg.btns && msg.split);

            return (
              <div key={msg.id} className="fd-msg">
                <div className="fd-bubble">
                  {msg.outKind === "loc" && (
                    <div className="fd-loc">
                      <div className="fd-map" aria-hidden="true">
                        <span className="fd-pin" />
                      </div>
                      <div className="fd-loc-t">{config.business.locationTitle}</div>
                      <div className="fd-loc-s">{config.business.locationAddress}</div>
                    </div>
                  )}

                  {msg.outKind === "doc" && (
                    <div>
                      <button
                        type="button"
                        disabled={!isWaiting}
                        className={`fd-docmsg ${isWaiting ? "fd-tap" : ""}`}
                        onClick={() => isWaiting && onActionTap(msg.id, "pdf")}
                      >
                        <span className="fd-pdf-ico">PDF</span>
                        <span className="fd-doc-info">
                          <span className="fd-doc-name">{msg.docName}</span>
                          <span className="fd-doc-size">{msg.docSize}</span>
                        </span>
                      </button>
                      {isWaiting && <span className="fd-tap-hint">Apasa sa deschizi</span>}
                    </div>
                  )}

                  {(!msg.outKind || msg.outKind === "text") && (
                    <>
                      <div className="whitespace-pre-line">{msg.text}</div>
                      {msg.footer && <div className="fd-footer-line">{msg.footer}</div>}
                    </>
                  )}

                  <div className="fd-meta">
                    <span>{msg.clock}</span>
                  </div>

                  {hasSplit && renderButtons(msg, true)}

                  {msg.flow && (
                    <div className="fd-split">
                      <button
                        type="button"
                        disabled={!isWaiting}
                        className={`fd-qbtn ${isWaiting ? "fd-tap" : ""}`}
                        onClick={() => isWaiting && onActionTap(msg.id, "flow")}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14z"
                          />
                        </svg>
                        <span>{msg.flow}</span>
                      </button>
                    </div>
                  )}

                  {msg.list && (
                    <div className="fd-split">
                      <button
                        type="button"
                        disabled={!isWaiting}
                        className={`fd-qbtn ${isWaiting ? "fd-tap" : ""}`}
                        onClick={() => isWaiting && onActionTap(msg.id, "list")}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M3 5h2v2H3zm4 0h14v2H7zm-4 6h2v2H3zm4 0h14v2H7zm-4 6h2v2H3zm4 0h14v2H7z"
                          />
                        </svg>
                        <span>{msg.list.buttonLabel}</span>
                      </button>
                    </div>
                  )}

                  {msg.cta && (
                    <div className="fd-split">
                      <button
                        type="button"
                        disabled={!isWaiting}
                        className={`fd-qbtn ${isWaiting ? "fd-tap" : ""}`}
                        onClick={() => isWaiting && onActionTap(msg.id, "cta")}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14zM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
                          />
                        </svg>
                        <span>{msg.cta}</span>
                      </button>
                    </div>
                  )}
                </div>

                {msg.btns && !hasSplit && renderButtons(msg, false)}
              </div>
            );
          })}

          {botTyping && (
            <div className="fd-typing" aria-label="Agentul scrie">
              <i />
              <i />
              <i />
            </div>
          )}
        </div>

        <div className="fd-composer">
          <div className={`fd-composer-field ${composerText ? "is-typing" : ""}`}>
            {composerText || "Mesaj"}
          </div>
          <div className="fd-composer-mic" aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M12 15a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v7a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z"
              />
            </svg>
          </div>
        </div>

        {toastText && <div className="fd-toast">{toastText}</div>}

        {overlay.type === "flow" && (
          <div className="fd-scrim">
            <div className="fd-sheet" role="dialog" aria-label={config.flowBooking.title}>
              <div className="fd-sheet-head">
                <button
                  type="button"
                  className="fd-sheet-x"
                  aria-label="Inchide"
                  onClick={onCloseOverlay}
                >
                  ✕
                </button>
                <b>{config.flowBooking.title}</b>
              </div>
              <div className="fd-sheet-body">
                <div>
                  <div className="fd-fl">{config.flowBooking.serviceLabel}</div>
                  <div className="fd-select-box">
                    <span>{config.flowBooking.serviceValue}</span>
                    <span>▾</span>
                  </div>
                </div>
                {config.flowBooking.extraFieldLabel && config.flowBooking.extraFieldValue && (
                  <div>
                    <div className="fd-fl">{config.flowBooking.extraFieldLabel}</div>
                    <div className="fd-select-box">
                      <span>{config.flowBooking.extraFieldValue}</span>
                    </div>
                  </div>
                )}
                <div>
                  <div className="fd-fl">{config.flowBooking.dayLabel}</div>
                  <div className="fd-pills">
                    {config.flowBooking.days.map((d, idx) => (
                      <button
                        key={d}
                        type="button"
                        className="fd-pill"
                        aria-pressed={flowDay === idx}
                        onClick={() => setFlowDay(idx)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="fd-fl">{config.flowBooking.timeLabel}</div>
                  <div className="fd-pills">
                    {config.flowBooking.times.map((tm, idx) => (
                      <button
                        key={tm}
                        type="button"
                        className="fd-pill"
                        aria-pressed={flowTime === idx}
                        onClick={() => setFlowTime(idx)}
                      >
                        {tm}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="fd-fl">{config.flowBooking.providerLabel}</div>
                  <div className="fd-select-box">
                    <span>{config.flowBooking.providerValue}</span>
                    <span>▾</span>
                  </div>
                </div>
              </div>
              <div className="fd-sheet-foot">
                <button
                  type="button"
                  className="fd-sheet-submit fd-tap"
                  onClick={() =>
                    onFlowConfirm(
                      `${config.flowBooking.replyPrefix} · ${config.flowBooking.days[flowDay]} · ${config.flowBooking.times[flowTime]}`,
                    )
                  }
                >
                  {config.flowBooking.confirmLabel}
                </button>
                <div className="fd-sheet-powered">
                  Programare direct in WhatsApp · {config.business.name}
                </div>
              </div>
            </div>
          </div>
        )}

        {overlay.type === "list" && (
          <div className="fd-scrim">
            <div className="fd-sheet" role="dialog" aria-label={overlay.list.title}>
              <div className="fd-sheet-head">
                <button
                  type="button"
                  className="fd-sheet-x"
                  aria-label="Inchide"
                  onClick={onCloseOverlay}
                >
                  ✕
                </button>
                <b>{overlay.list.title}</b>
              </div>
              <div className="fd-sheet-body fd-sheet-list">
                {overlay.list.sections.map((sec, si) => (
                  <div key={sec.title || si}>
                    {sec.title && <div className="fd-sec-label">{sec.title}</div>}
                    {sec.items.map((item, ii) => {
                      const active = listSelection[0] === si && listSelection[1] === ii;
                      return (
                        <button
                          key={item}
                          type="button"
                          className="fd-radio-row"
                          aria-pressed={active}
                          onClick={() => setListSelection([si, ii])}
                        >
                          <span>{item}</span>
                          <span className="fd-radio" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <div className="fd-sheet-foot">
                <button
                  type="button"
                  className="fd-sheet-submit fd-tap"
                  onClick={() => {
                    const sec = overlay.list.sections[listSelection[0]];
                    const item = sec?.items[listSelection[1]] ?? "";
                    const reply =
                      overlay.list.replyText ||
                      (sec?.title ? `${sec.title} · ${item}` : item);
                    onListConfirm(reply);
                  }}
                >
                  Trimite
                </button>
              </div>
            </div>
          </div>
        )}

        {overlay.type === "pdf" && (
          <div className="fd-pdf-view" role="dialog" aria-label={config.report.fileName}>
            <div className="fd-pdf-head">
              <button
                type="button"
                className="fd-pdf-close fd-tap"
                aria-label="Inchide raportul"
                onClick={onPdfClose}
              >
                ✕
              </button>
              <b>{config.report.fileName}</b>
              <span>2 pagini</span>
            </div>
            <div className="fd-pdf-body" ref={pdfBodyRef}>
              <div className="fd-pg">
                <div className="fd-pg-top">
                  <span
                    className="fd-pg-av"
                    style={{ background: config.business.avatarBg }}
                  >
                    {config.business.initials}
                  </span>
                  <div className="fd-pg-who">
                    <b>{config.business.name}</b>
                    <span>{config.business.tagline}</span>
                  </div>
                  <span className="fd-pg-num">1 / 2</span>
                </div>
                <h6>{config.report.title}</h6>
                <p className="fd-pg-sub">{config.report.period}</p>

                <div className="fd-kpis">
                  {config.report.kpisPage1.map((k) => (
                    <div key={k.label} className="fd-kpi">
                      <div className="fd-kpi-v">{k.value}</div>
                      <div className="fd-kpi-l">{k.label}</div>
                      {k.sub && <div className="fd-kpi-d">{k.sub}</div>}
                    </div>
                  ))}
                </div>

                <div className="fd-pg-h">{config.report.funnelTitle}</div>
                <div className="fd-bars">
                  {config.report.funnelBars.map((b) => (
                    <div key={b.label} className="fd-bar-row">
                      <span>{b.label}</span>
                      <span className="fd-bar-tr">
                        <i style={{ width: `${Math.round((b.value / maxFunnel) * 100)}%` }} />
                      </span>
                      <b>{b.display ?? b.value}</b>
                    </div>
                  ))}
                </div>

                <div className="fd-pg-h">{config.report.sourcesTitle}</div>
                <div className="fd-bars">
                  {config.report.sourcesBars.map((b) => (
                    <div key={b.label} className="fd-bar-row">
                      <span>{b.label}</span>
                      <span className="fd-bar-tr">
                        <i style={{ width: `${Math.round((b.value / maxSource) * 100)}%` }} />
                      </span>
                      <b>{b.display ?? b.value}</b>
                    </div>
                  ))}
                </div>
              </div>

              <div className="fd-pg">
                <div className="fd-pg-top">
                  <span
                    className="fd-pg-av"
                    style={{ background: config.business.avatarBg }}
                  >
                    {config.business.initials}
                  </span>
                  <div className="fd-pg-who">
                    <b>{config.business.name}</b>
                    <span>{config.report.kpisPage2Title}</span>
                  </div>
                  <span className="fd-pg-num">2 / 2</span>
                </div>

                <div className="fd-kpis">
                  {config.report.kpisPage2.map((k) => (
                    <div key={k.label} className="fd-kpi">
                      <div className="fd-kpi-v">{k.value}</div>
                      <div className="fd-kpi-l">{k.label}</div>
                    </div>
                  ))}
                </div>

                <div className="fd-pg-h">{config.report.notesTitle}</div>
                <ul className="fd-pg-list">
                  {config.report.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>

                <div className="fd-pg-fine">
                  Date exemplu pentru demonstratie. Cifrele reale vin direct din uneltele tale,
                  fara sa stocam date sensibile in afara conturilor tale.
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

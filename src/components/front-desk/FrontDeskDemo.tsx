import { useCallback, useEffect, useRef, useState } from "react";
import type {
  BookingRow,
  IndustryDemoConfig,
  ToolTabKey,
} from "../../data/front-desk/types";
import LaptopMock from "./LaptopMock";
import PhoneFrame, {
  type ActiveOverlay,
  type RenderedMessage,
} from "./PhoneFrame";
import "./front-desk.css";

type AutoplayMode = "off" | "scene" | "all";

interface Props {
  config: IndustryDemoConfig;
  defaultAutoplayMode?: AutoplayMode;
}

type ConnDir = "idle" | "up" | "down";

interface ConnState {
  dir: ConnDir;
  label: string;
}

function cloneRow(row: BookingRow): BookingRow {
  return { ...row, crm: { ...row.crm } };
}

function buildInitialRows(config: IndustryDemoConfig, sceneIdx: number): BookingRow[] {
  const scene = config.scenes[sceneIdx];
  return scene.initialRows
    .map((id) => {
      const base = config.baseRows[id];
      if (!base) return null;
      const cloned = cloneRow(base);
      const override = scene.rowOverrides?.[id];
      if (override) {
        Object.assign(cloned, override);
        if (override.crm) {
          cloned.crm = { ...cloned.crm, ...override.crm };
        }
      }
      return cloned;
    })
    .filter((r): r is BookingRow => r !== null);
}

export default function FrontDeskDemo({
  config,
  defaultAutoplayMode = "scene",
}: Props) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeTool, setActiveTool] = useState<ToolTabKey>(config.defaultTool);
  const [autoplayMode, setAutoplayMode] = useState<AutoplayMode>(defaultAutoplayMode);

  const [rows, setRows] = useState<BookingRow[]>(() => buildInitialRows(config, 0));
  const [flashRowId, setFlashRowId] = useState<string | null>(null);
  const [mobileSyncNote, setMobileSyncNote] = useState<string | null>(null);
  const [clock, setClock] = useState(config.scenes[0].clock);
  const [messages, setMessages] = useState<RenderedMessage[]>([]);
  const [botTyping, setBotTyping] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [toastText, setToastText] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<ActiveOverlay>({ type: "none" });
  const [waitingMsgId, setWaitingMsgId] = useState<string | null>(null);
  const [waitingHint, setWaitingHint] = useState<string | null>(null);
  const [sceneDone, setSceneDone] = useState(false);

  const [caption, setCaption] = useState<{ ai: boolean; text: string }>({
    ai: false,
    text: "",
  });
  const [c1, setC1] = useState<ConnState>({ dir: "idle", label: "" });
  const [c2, setC2] = useState<ConnState>({ dir: "idle", label: "" });
  const [activeNodes, setActiveNodes] = useState<{
    wa: boolean;
    ai: boolean;
    tools: boolean;
  }>({ wa: false, ai: false, tools: false });

  // Refs for cancellation-safe async step runner
  const runIdRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const c1TimerRef = useRef<number | null>(null);
  const c2TimerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const stepIdxRef = useRef(0);
  const sceneIdxRef = useRef(0);
  const autoplayModeRef = useRef<AutoplayMode>(defaultAutoplayMode);
  const waitingActionRef = useRef<(() => void) | null>(null);
  const pendingSheetDoneRef = useRef<((val?: string) => void) | null>(null);
  const msgCounterRef = useRef(0);
  const firmaRef = useRef<string | null>(null);

  const trackDemo = useCallback(
    (event: string, extra?: Record<string, string | number | boolean>) => {
      try {
        const w = window as unknown as {
          umami?: { track?: (name: string, data?: Record<string, unknown>) => void };
        };
        if (!w.umami?.track) return;
        const payload: Record<string, unknown> = { niche: config.key, ...extra };
        if (firmaRef.current) payload.firma = firmaRef.current;
        w.umami.track(event, payload);
      } catch {
        // Ignore analytics errors
      }
    },
    [config.key],
  );

  const isAutoActive = () => autoplayModeRef.current !== "off";

  const clearMainTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const setMode = useCallback((mode: AutoplayMode) => {
    autoplayModeRef.current = mode;
    setAutoplayMode(mode);
  }, []);

  const showToast = useCallback((text: string) => {
    setToastText(text);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastText(null), 2000);
  }, []);

  const pulseConn = useCallback(
    (
      which: "c1" | "c2",
      dir: "up" | "down",
      label: string,
      nodes: { wa?: boolean; ai?: boolean; tools?: boolean },
    ) => {
      setActiveNodes({
        wa: Boolean(nodes.wa),
        ai: Boolean(nodes.ai),
        tools: Boolean(nodes.tools),
      });
      if (which === "c1") {
        setC1({ dir: "idle", label });
        requestAnimationFrame(() => setC1({ dir, label }));
        if (c1TimerRef.current !== null) window.clearTimeout(c1TimerRef.current);
        c1TimerRef.current = window.setTimeout(
          () => setC1((prev) => ({ ...prev, dir: "idle" })),
          1200,
        );
      } else {
        setC2({ dir: "idle", label });
        requestAnimationFrame(() => setC2({ dir, label }));
        if (c2TimerRef.current !== null) window.clearTimeout(c2TimerRef.current);
        c2TimerRef.current = window.setTimeout(
          () => setC2((prev) => ({ ...prev, dir: "idle" })),
          1200,
        );
      }
    },
    [],
  );

  const triggerFlash = useCallback((rowId: string) => {
    setFlashRowId(null);
    requestAnimationFrame(() => setFlashRowId(rowId));
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashRowId(null), 1800);
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    clearMainTimer();
    timerRef.current = window.setTimeout(fn, ms);
  }, []);

  const runNextStepRef = useRef<(myRun: number) => void>(() => {});
  const startSceneRef = useRef<(idx: number) => void>(() => {});

  const appendMessage = useCallback((msg: Omit<RenderedMessage, "id">): string => {
    msgCounterRef.current += 1;
    const id = `m-${msgCounterRef.current}`;
    setMessages((prev) => [...prev, { ...msg, id }]);
    return id;
  }, []);

  const markResolved = useCallback((id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, resolved: true } : m)),
    );
  }, []);

  const runNextStep = useCallback(
    (myRun: number) => {
      if (myRun !== runIdRef.current) return;
      const scene = config.scenes[sceneIdxRef.current];
      const idx = stepIdxRef.current;

      if (idx >= scene.steps.length) {
        setSceneDone(true);
        setWaitingMsgId(null);
        setWaitingHint(null);
        waitingActionRef.current = null;

        // "scene" mode plays Scene 1 smoothly, then pauses cleanly so the visitor can read or explore
        if (autoplayModeRef.current === "scene") {
          setMode("off");
          return;
        }

        // "all" mode loops continuously across all 6 scenes (ideal for video capture)
        if (autoplayModeRef.current === "all") {
          if (sceneIdxRef.current === 0) {
            const sequence: ToolTabKey[] = (
              ["sheets", "calendar", "crm"] as ToolTabKey[]
            ).filter((k) => k !== config.defaultTool);
            schedule(() => {
              if (myRun !== runIdRef.current || autoplayModeRef.current !== "all") return;
              setActiveTool(sequence[0]);
              schedule(() => {
                if (myRun !== runIdRef.current || autoplayModeRef.current !== "all") return;
                setActiveTool(sequence[1]);
                schedule(() => {
                  if (myRun !== runIdRef.current || autoplayModeRef.current !== "all") return;
                  setActiveTool(config.defaultTool);
                  startSceneRef.current(1);
                }, 1700);
              }, 1700);
            }, 1200);
          } else {
            const nextIdx =
              sceneIdxRef.current >= config.scenes.length - 1
                ? 0
                : sceneIdxRef.current + 1;
            schedule(() => {
              if (myRun !== runIdRef.current || autoplayModeRef.current !== "all") return;
              startSceneRef.current(nextIdx);
            }, 2200);
          }
        }
        return;
      }

      stepIdxRef.current = idx + 1;
      const step = scene.steps[idx];
      const go = (ms: number) =>
        schedule(() => runNextStepRef.current(myRun), ms);

      if (step.t === "day") {
        appendMessage({ kind: "day", text: step.text });
        go(320);
        return;
      }

      if (step.t === "wait") {
        go(step.ms);
        return;
      }

      if (step.t === "switchTool") {
        setActiveTool(step.tool);
        if (step.caption) setCaption({ ai: false, text: step.caption });
        go(900);
        return;
      }

      if (step.t === "log") {
        setCaption({ ai: Boolean(step.ai), text: step.text });
        if (step.read) {
          pulseConn("c2", "up", step.connLabel || "Citeste agenda", {
            ai: true,
            tools: true,
          });
        }
        go(480);
        return;
      }

      if (step.t === "sync") {
        pulseConn(
          "c2",
          "down",
          step.connLabel || "Actualizeaza uneltele",
          { ai: true, tools: true },
        );
        setRows((prev) => {
          if (step.action === "add") {
            const base = config.baseRows[step.rowId];
            if (!base) return prev;
            if (prev.some((r) => r.id === step.rowId)) return prev;
            const added = cloneRow(base);
            if (step.patch) {
              Object.assign(added, step.patch);
              if (step.patch.crm) added.crm = { ...added.crm, ...step.patch.crm };
            }
            return [...prev, added];
          }
          return prev.map((r) => {
            if (r.id !== step.rowId) return r;
            const nextRow = cloneRow(r);
            if (step.patch) {
              Object.assign(nextRow, step.patch);
              if (step.patch.crm) {
                nextRow.crm = { ...nextRow.crm, ...step.patch.crm };
              }
            }
            return nextRow;
          });
        });
        triggerFlash(step.rowId);
        if (step.toast) {
          showToast(step.toast);
          setMobileSyncNote(step.toast);
        }
        go(900);
        return;
      }

      if (step.t === "me") {
        const msgClock = step.clock || scene.clock;
        setClock(msgClock);
        pulseConn("c1", "down", scene.cInLabel || "Mesaj client", {
          wa: true,
          ai: true,
        });
        appendMessage({
          kind: "me",
          text: step.text,
          quote: step.quote,
          clock: msgClock,
        });
        go(600);
        return;
      }

      if (step.t === "type") {
        const full = step.text;
        const msgClock = step.clock || scene.clock;
        setClock(msgClock);
        let charIdx = 0;
        const stepSize = Math.max(2, Math.round(full.length / 18));
        const tick = () => {
          if (myRun !== runIdRef.current) return;
          charIdx = Math.min(full.length, charIdx + stepSize);
          setComposerText(full.slice(0, charIdx));
          if (charIdx < full.length) {
            schedule(tick, 42);
          } else {
            schedule(() => {
              if (myRun !== runIdRef.current) return;
              setComposerText("");
              pulseConn("c1", "down", scene.cInLabel || "Mesaj client", {
                wa: true,
                ai: true,
              });
              appendMessage({ kind: "me", text: full, clock: msgClock });
              go(520);
            }, 340);
          }
        };
        schedule(tick, 320);
        return;
      }

      if (step.t === "out") {
        const msgClock = step.clock || scene.clock;
        setClock(msgClock);
        setBotTyping(true);
        const typingMs = step.text && step.text.length > 85 ? 880 : 600;
        const autoTapDelay = autoplayModeRef.current === "scene" ? 1500 : 1250;

        schedule(() => {
          if (myRun !== runIdRef.current) return;
          setBotTyping(false);
          pulseConn("c1", "up", step.connLabel || "Raspuns automat", {
            wa: true,
            ai: true,
          });
          const msgId = appendMessage({
            kind: "out",
            text: step.text,
            clock: msgClock,
            footer: step.footer,
            btns: step.btns,
            pick: step.pick,
            split: step.split,
            flow: step.flow,
            list: step.list,
            cta: step.cta,
            ctaToast: step.ctaToast,
            outKind: step.kind || "text",
            docName: step.docName,
            docSize: step.docSize,
            openPdf: step.openPdf,
          });

          if (step.flow) {
            const trigger = () => {
              if (myRun !== runIdRef.current) return;
              markResolved(msgId);
              setWaitingMsgId(null);
              setWaitingHint(null);
              waitingActionRef.current = null;
              setOverlay({ type: "flow" });
              pendingSheetDoneRef.current = () => {
                if (myRun !== runIdRef.current) return;
                setOverlay({ type: "none" });
                go(260);
              };
              if (isAutoActive()) {
                schedule(() => {
                  if (myRun !== runIdRef.current || !isAutoActive()) return;
                  pendingSheetDoneRef.current?.();
                }, 1550);
              }
            };
            setWaitingMsgId(msgId);
            setWaitingHint("Apasa butonul care pulseaza ca sa confirmi ora");
            waitingActionRef.current = trigger;
            if (isAutoActive()) schedule(trigger, autoTapDelay);
            return;
          }

          if (step.list) {
            const listCfg = step.list;
            const trigger = () => {
              if (myRun !== runIdRef.current) return;
              markResolved(msgId);
              setWaitingMsgId(null);
              setWaitingHint(null);
              waitingActionRef.current = null;
              setOverlay({ type: "list", list: listCfg });
              pendingSheetDoneRef.current = (label?: string) => {
                if (myRun !== runIdRef.current) return;
                setOverlay({ type: "none" });
                const reply = label || listCfg.replyText || "";
                pulseConn("c1", "down", scene.cInLabel || "Mesaj client", {
                  wa: true,
                  ai: true,
                });
                appendMessage({ kind: "me", text: reply, clock: msgClock });
                go(500);
              };
              if (isAutoActive()) {
                schedule(() => {
                  if (myRun !== runIdRef.current || !isAutoActive()) return;
                  pendingSheetDoneRef.current?.(listCfg.replyText);
                }, 1450);
              }
            };
            setWaitingMsgId(msgId);
            setWaitingHint("Deschide lista si alege noua ora");
            waitingActionRef.current = trigger;
            if (isAutoActive()) schedule(trigger, autoTapDelay);
            return;
          }

          if (step.openPdf) {
            const trigger = () => {
              if (myRun !== runIdRef.current) return;
              markResolved(msgId);
              setWaitingMsgId(null);
              setWaitingHint(null);
              waitingActionRef.current = null;
              setOverlay({ type: "pdf" });
              pendingSheetDoneRef.current = () => {
                if (myRun !== runIdRef.current) return;
                setOverlay({ type: "none" });
                go(400);
              };
              if (isAutoActive()) {
                schedule(() => {
                  if (myRun !== runIdRef.current || !isAutoActive()) return;
                  const body = document.querySelector(".fd-pdf-body");
                  if (body) body.scrollTo({ top: body.scrollHeight, behavior: "smooth" });
                  schedule(() => {
                    if (myRun !== runIdRef.current || !isAutoActive()) return;
                    pendingSheetDoneRef.current?.();
                  }, 2200);
                }, 2000);
              }
            };
            setWaitingMsgId(msgId);
            setWaitingHint("Apasa pe raportul PDF ca sa il rasfoiesti");
            waitingActionRef.current = trigger;
            if (isAutoActive()) schedule(trigger, autoTapDelay);
            return;
          }

          if (step.cta) {
            const toastMsg = step.ctaToast || "Se deschide linkul Google";
            const trigger = () => {
              if (myRun !== runIdRef.current) return;
              markResolved(msgId);
              setWaitingMsgId(null);
              setWaitingHint(null);
              waitingActionRef.current = null;
              showToast(toastMsg);
              go(900);
            };
            setWaitingMsgId(msgId);
            setWaitingHint("Apasa butonul pentru recenzia Google");
            waitingActionRef.current = trigger;
            if (isAutoActive()) schedule(trigger, autoTapDelay);
            return;
          }

          if (step.btns && step.pick !== null && step.pick !== undefined) {
            const pickIdx = step.pick;
            const chosenLabel = step.btns[pickIdx];
            const quoteText =
              step.text.length > 62 ? `${step.text.slice(0, 62)}...` : step.text;
            const trigger = () => {
              if (myRun !== runIdRef.current) return;
              markResolved(msgId);
              setWaitingMsgId(null);
              setWaitingHint(null);
              waitingActionRef.current = null;
              pulseConn("c1", "down", scene.cInLabel || "Raspuns client", {
                wa: true,
                ai: true,
              });
              appendMessage({
                kind: "me",
                text: chosenLabel,
                quote: quoteText,
                clock: msgClock,
              });
              go(550);
            };
            setWaitingMsgId(msgId);
            setWaitingHint(`Apasa "${chosenLabel}" din chat pentru a continua`);
            waitingActionRef.current = trigger;
            if (isAutoActive()) schedule(trigger, autoTapDelay);
            return;
          }

          go(750);
        }, typingMs);
        return;
      }

      go(250);
    },
    [
      appendMessage,
      config,
      markResolved,
      pulseConn,
      schedule,
      setMode,
      showToast,
      triggerFlash,
    ],
  );

  runNextStepRef.current = runNextStep;

  const startScene = useCallback(
    (idx: number) => {
      runIdRef.current += 1;
      const myRun = runIdRef.current;
      clearMainTimer();
      sceneIdxRef.current = idx;
      stepIdxRef.current = 0;
      waitingActionRef.current = null;
      pendingSheetDoneRef.current = null;

      const scene = config.scenes[idx];
      setSceneIdx(idx);
      setRows(buildInitialRows(config, idx));
      setFlashRowId(null);
      setMobileSyncNote(null);
      setClock(scene.clock);
      setMessages([]);
      setBotTyping(false);
      setComposerText("");
      setOverlay({ type: "none" });
      setWaitingMsgId(null);
      setWaitingHint(null);
      setSceneDone(false);
      setCaption({ ai: false, text: "" });
      setC1({ dir: "idle", label: "" });
      setC2({ dir: "idle", label: "" });
      setActiveNodes({ wa: false, ai: false, tools: false });

      try {
        if (window.location.hash.slice(1) !== scene.key) {
          window.history.replaceState(null, "", `#${scene.key}`);
        }
      } catch {
        // Ignore history restrictions
      }

      schedule(() => runNextStepRef.current(myRun), 320);
    },
    [config, schedule],
  );

  startSceneRef.current = startScene;

  // Initial mount: read ?autoplay=0|1, ?tool=..., ?firma=..., and #hash
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const rawFirma = (params.get("firma") || params.get("pentru") || "").trim();
    if (rawFirma) {
      firmaRef.current = rawFirma.replace(/\s+/g, " ").slice(0, 60);
    }

    const autoParam = params.get("autoplay");
    if (autoParam === "1" || autoParam === "true" || autoParam === "all") {
      setMode("all");
    } else if (autoParam === "0" || autoParam === "false") {
      setMode("off");
    } else {
      setMode(defaultAutoplayMode);
    }

    const toolParam = params.get("tool");
    if (toolParam === "sheets" || toolParam === "calendar" || toolParam === "crm") {
      setActiveTool(toolParam);
    }

    const hashKey = window.location.hash.slice(1);
    const initialIdx = Math.max(
      0,
      config.scenes.findIndex((s) => s.key === hashKey),
    );
    startScene(initialIdx);

    return () => {
      runIdRef.current += 1;
      clearMainTimer();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (c1TimerRef.current !== null) window.clearTimeout(c1TimerRef.current);
      if (c2TimerRef.current !== null) window.clearTimeout(c2TimerRef.current);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, [config, defaultAutoplayMode, setMode, startScene]);

  const toggleFullAutoplay = () => {
    const sceneKey = config.scenes[sceneIdxRef.current]?.key || "";
    if (autoplayModeRef.current !== "off") {
      trackDemo("demo-autoplay", { state: "pause", scene: sceneKey });
      setMode("off");
      if (waitingActionRef.current || overlay.type !== "none") {
        clearMainTimer();
      }
      return;
    }

    trackDemo("demo-autoplay", { state: "start", scene: sceneKey });
    setMode("all");
    if (waitingActionRef.current) {
      schedule(() => waitingActionRef.current?.(), 350);
    } else if (overlay.type !== "none" && pendingSheetDoneRef.current) {
      schedule(() => pendingSheetDoneRef.current?.(), 700);
    } else if (sceneDone) {
      const nextIdx =
        sceneIdxRef.current >= config.scenes.length - 1
          ? 0
          : sceneIdxRef.current + 1;
      startScene(nextIdx);
    }
  };

  const handleTabSelect = (idx: number) => {
    trackDemo("demo-scene-tab", {
      scene: config.scenes[idx]?.key || "",
      from_scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    setMode("off");
    startScene(idx);
  };

  const handleToolSelect = (tool: ToolTabKey) => {
    trackDemo("demo-tool-tab", {
      tool,
      scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    if (autoplayModeRef.current === "all") {
      setMode("off");
    }
    setActiveTool(tool);
  };

  const handleActionTap = (
    _msgId: string,
    actionType: "btn" | "flow" | "list" | "cta" | "pdf",
  ) => {
    trackDemo("demo-chat-tap", {
      action: actionType,
      scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    setMode("off");
    clearMainTimer();
    waitingActionRef.current?.();
  };

  const handleFlowConfirm = () => {
    trackDemo("demo-sheet-confirm", {
      sheet: "booking",
      scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    setMode("off");
    clearMainTimer();
    pendingSheetDoneRef.current?.();
  };

  const handleListConfirm = (selectedLabel: string) => {
    trackDemo("demo-sheet-confirm", {
      sheet: "list",
      scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    setMode("off");
    clearMainTimer();
    pendingSheetDoneRef.current?.(selectedLabel);
  };

  const handleCloseOverlay = () => {
    setMode("off");
    clearMainTimer();
    setOverlay({ type: "none" });
    pendingSheetDoneRef.current?.();
  };

  const handlePdfClose = () => {
    trackDemo("demo-pdf-close", {
      scene: config.scenes[sceneIdxRef.current]?.key || "",
    });
    setMode("off");
    clearMainTimer();
    pendingSheetDoneRef.current?.();
  };

  const handleNextStepButton = () => {
    const sceneKey = config.scenes[sceneIdxRef.current]?.key || "";
    if (waitingActionRef.current) {
      trackDemo("demo-next", { kind: "step", scene: sceneKey });
      setMode("off");
      clearMainTimer();
      waitingActionRef.current();
    } else if (overlay.type !== "none" && pendingSheetDoneRef.current) {
      trackDemo("demo-next", { kind: "step", scene: sceneKey });
      setMode("off");
      clearMainTimer();
      pendingSheetDoneRef.current();
    } else if (sceneDone) {
      const isLoop = sceneIdx >= config.scenes.length - 1;
      trackDemo("demo-next", {
        kind: isLoop ? "loop" : "scene",
        scene: sceneKey,
      });
      setMode("off");
      const nextIdx = isLoop ? 0 : sceneIdx + 1;
      startScene(nextIdx);
    }
  };

  const currentScene = config.scenes[sceneIdx];
  const isLastScene = sceneIdx >= config.scenes.length - 1;
  const nextScene = !isLastScene ? config.scenes[sceneIdx + 1] : null;
  const playingNow = autoplayMode !== "off";

  return (
    <div className="fd-demo">
      {/* Use-case selector bar + autoplay toggle */}
      <div className="fd-toolbar">
        {/* Desktop (>= 768px): 6-tab segmented bar */}
        <div className="fd-tabs-scroll">
          <div className="seg fd-tabs" role="tablist" aria-label="Scenarii demo">
            {config.scenes.map((sc, idx) => (
              <button
                key={sc.key}
                type="button"
                role="tab"
                aria-selected={idx === sceneIdx}
                className="seg-item fd-tab-btn"
                onClick={() => handleTabSelect(idx)}
              >
                <span className="fd-tab-num">{idx + 1}</span>
                <span>{sc.tabLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile (< 768px): native Ink UI select so all 6 scenarios are obvious */}
        <div className="fd-mobile-select-wrap">
          <label className="sr-only" htmlFor="fd-scene-select">
            Alege scenariul
          </label>
          <select
            id="fd-scene-select"
            className="select fd-mobile-select"
            value={sceneIdx}
            onChange={(e) => handleTabSelect(Number(e.target.value))}
          >
            {config.scenes.map((sc, idx) => (
              <option key={sc.key} value={idx}>
                {idx + 1}/{config.scenes.length} · {sc.tabLabel}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className={`btn btn-sm fd-auto-btn ${playingNow ? "btn-primary" : "btn-secondary"}`}
          onClick={toggleFullAutoplay}
          aria-pressed={playingNow}
        >
          {playingNow ? (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
              <span>Pauza</span>
            </>
          ) : (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M8 5v14l11-7z" />
              </svg>
              <span className="fd-auto-label-desktop">Ruleaza tot automat</span>
              <span className="fd-auto-label-mobile">Auto</span>
            </>
          )}
        </button>
      </div>

      {/* Active scenario one-line title */}
      <p className="fd-scene-title">{currentScene.title}</p>

      {/* Main 2-column stage: Phone (left) | Flow + Laptop (right) */}
      <div className="fd-stage">
        <div className="fd-phone-col">
          <PhoneFrame
            config={config}
            scene={currentScene}
            clock={clock}
            messages={messages}
            botTyping={botTyping}
            composerText={composerText}
            toastText={toastText}
            overlay={overlay}
            waitingMsgId={waitingMsgId}
            onActionTap={handleActionTap}
            onFlowConfirm={handleFlowConfirm}
            onListConfirm={handleListConfirm}
            onCloseOverlay={handleCloseOverlay}
            onPdfClose={handlePdfClose}
          />

          {/* Compact mobile-only sync confirmation right under the phone */}
          {mobileSyncNote && (
            <a
              href="#fd-tools"
              className="fd-mobile-sync"
              onClick={() =>
                trackDemo("demo-mobile-sync-jump", { scene: currentScene.key })
              }
            >
              <span className="fd-mobile-sync-main">
                <svg
                  className="fd-mobile-sync-ico"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.16" />
                  <path
                    d="M8 12.4l2.6 2.6L16.5 9"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="fd-mobile-sync-text">{mobileSyncNote}</span>
              </span>
              <span className="fd-mobile-sync-cta">Vezi ↓</span>
            </a>
          )}

          <div className="fd-phone-controls">
            {waitingHint && !playingNow && (
              <p className="fd-hint-line">
                <span className="fd-hint-dot" aria-hidden="true" />
                {waitingHint}
              </p>
            )}

            <div className="fd-endbar">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  trackDemo("demo-restart", { scene: currentScene.key });
                  setMode("off");
                  startScene(sceneIdx);
                }}
              >
                Reia scena
              </button>

              {!playingNow && (waitingMsgId || overlay.type !== "none") && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleNextStepButton}
                >
                  Pasul urmator ›
                </button>
              )}

              {sceneDone && !playingNow && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm fd-next-pulse"
                  onClick={handleNextStepButton}
                >
                  {nextScene
                    ? `Urmatorul: ${nextScene.tabLabel} ›`
                    : "Reia de la pasul 1"}
                </button>
              )}
            </div>
          </div>
        </div>

        <section className="fd-flow" aria-label="Cum circula datele in timp real">
          {/* Node 1: Client on WhatsApp */}
          <div className={`fd-node fd-node-wa ${activeNodes.wa ? "is-on" : ""}`}>
            <div className="fd-n-ico fd-ico-wa" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  fill="#fff"
                  d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"
                />
              </svg>
            </div>
            <div className="fd-n-txt">
              <div className="fd-n-title">
                {currentScene.waCardTitle || "Client pe WhatsApp"}
              </div>
              <div className="fd-n-sub">
                {currentScene.waCardSub ||
                  "Ruleaza pe numarul tau de WhatsApp. Poti raspunde oricand manual."}
              </div>
            </div>
          </div>

          {/* Connector 1 */}
          <div className={`fd-conn ${c1.dir !== "idle" ? `is-${c1.dir}` : ""}`}>
            <span className="fd-line" aria-hidden="true">
              <i className="fd-dot" />
            </span>
            <span className="fd-conn-label">{c1.label}</span>
          </div>

          {/* Node 2: Assistant (natural Romanian title, dark Ink card) */}
          <div className={`fd-node fd-node-ai ${activeNodes.ai ? "is-on" : ""}`}>
            <div className="fd-n-ico fd-ico-ai" aria-hidden="true">
              AI
            </div>
            <div className="fd-n-txt">
              <div className="fd-n-title">{config.assistantName}</div>
              <div className="fd-n-sub">{config.assistantSub}</div>
              <div className="fd-caption">
                {caption.text ? (
                  <>
                    {caption.ai && <span className="fd-ai-badge">AI</span>}
                    <span>{caption.text}</span>
                  </>
                ) : (
                  <span className="fd-caption-idle">
                    Asteapta mesajul din conversatie...
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Connector 2 */}
          <div className={`fd-conn ${c2.dir !== "idle" ? `is-${c2.dir}` : ""}`}>
            <span className="fd-line" aria-hidden="true">
              <i className="fd-dot" />
            </span>
            <span className="fd-conn-label">{c2.label}</span>
          </div>

          {/* Node 3: Your tools + Laptop Mock */}
          <div className="fd-tools-node" id="fd-tools">
            <div className="fd-tools-head">
              <div className="fd-n-ico fd-ico-tools" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="2.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M3 10h18M9 10v10"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>
              <div className="fd-n-txt">
                <div className="fd-n-title">Uneltele tale</div>
                <div className="fd-n-sub">
                  Datele ajung direct in uneltele tale. Fara software nou de invatat, fara
                  date blocate.
                </div>
              </div>
            </div>

            <LaptopMock
              config={config}
              activeTool={activeTool}
              onSelectTool={handleToolSelect}
              rows={rows}
              flashRowId={flashRowId}
              highlighted={activeNodes.tools}
            />
          </div>
        </section>
      </div>
    </div>
  );
}

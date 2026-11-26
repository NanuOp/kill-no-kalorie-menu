"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BADGES,
  applyAction,
  levelFromXp,
  loadQuest,
  saveQuest,
  type AwardResult,
  type BadgeId,
  type LevelInfo,
  type QuestAction,
  type QuestState,
} from "@/lib/quest";

type Toast = {
  id: number;
  xp: number;
  leveledUp?: boolean;
  badge?: BadgeId;
  title?: string;
};

type QuestContextValue = {
  state: QuestState;
  level: LevelInfo;
  award: (action: QuestAction) => AwardResult | null;
  hudOpen: boolean;
  setHudOpen: (open: boolean) => void;
};

const QuestContext = createContext<QuestContextValue | null>(null);

export function useQuest() {
  const ctx = useContext(QuestContext);
  if (!ctx) throw new Error("useQuest must be used within QuestProvider");
  return ctx;
}

function QuestHUD({
  level,
  state,
  open,
  onToggle,
}: {
  level: LevelInfo;
  state: QuestState;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex flex-col items-end gap-2">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="pointer-events-auto w-[min(92vw,20rem)] rounded-2xl border border-paper/15 bg-ink/95 p-4 text-paper shadow-2xl backdrop-blur-md"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-mango">
              Indulgence Passport
            </p>
            <p className="mt-1 font-display text-2xl uppercase tracking-tight">
              {level.title}
            </p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-mango to-berry"
                initial={false}
                animate={{ width: `${Math.round(level.progress * 100)}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-paper/50">
              {level.xp} IP · Level {level.level}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(Object.keys(BADGES) as BadgeId[]).map((id) => {
                const earned = state.badges.includes(id);
                const b = BADGES[id];
                return (
                  <div
                    key={id}
                    title={b.hint}
                    className={`flex flex-col items-center rounded-xl border px-1 py-2 text-center transition-colors ${
                      earned
                        ? "border-mango/40 bg-mango/10"
                        : "border-paper/10 bg-paper/5 opacity-40 grayscale"
                    }`}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-paper/20 font-mono text-[9px] font-medium tracking-wide">
                      {b.abbr}
                    </span>
                    <span className="mt-1 font-mono text-[8px] uppercase leading-tight tracking-wide">
                      {b.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onToggle}
        className="pointer-events-auto group flex items-center gap-3 rounded-full border border-paper/20 bg-ink/90 py-2 pl-3 pr-4 text-paper shadow-xl backdrop-blur-md transition-colors hover:border-mango/50"
        aria-label="Toggle indulgence passport"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-mango to-berry font-display text-sm text-ink">
          {level.level}
        </span>
        <span className="hidden text-left sm:block">
          <span className="block font-mono text-[9px] uppercase tracking-widest text-paper/50">
            Indulgence
          </span>
          <span className="block font-display text-sm uppercase tracking-wide">
            {level.xp} IP
          </span>
        </span>
        <span className="ml-1 h-8 w-1 overflow-hidden rounded-full bg-paper/10 sm:ml-0">
          <span
            className="block w-full rounded-full bg-mango transition-all duration-500"
            style={{ height: `${Math.max(12, level.progress * 100)}%` }}
          />
        </span>
      </button>
    </div>
  );
}

function QuestToasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="pointer-events-none fixed bottom-24 right-5 z-[95] flex flex-col items-end gap-2 sm:bottom-5 sm:left-5 sm:right-auto">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="rounded-xl border border-mango/30 bg-ink px-4 py-3 text-paper shadow-xl"
          >
            {t.leveledUp && t.title && (
              <p className="font-display text-lg uppercase tracking-tight text-mango">
                Level up — {t.title}
              </p>
            )}
            {t.badge && (
              <p className="font-mono text-xs uppercase tracking-widest">
                Badge unlocked — {BADGES[t.badge].label}
              </p>
            )}
            {t.xp > 0 && (
              <p className="font-mono text-[10px] uppercase tracking-widest text-paper/70">
                +{t.xp} indulgence points
              </p>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function QuestProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuestState>(() => loadQuest());
  const [ready, setReady] = useState(false);
  const [hudOpen, setHudOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    setState(loadQuest());
    setReady(true);
  }, []);

  const level = useMemo(() => levelFromXp(state.xp), [state.xp]);

  const pushToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const award = useCallback(
    (action: QuestAction): AwardResult | null => {
      if (!ready) return null;
      const result = applyAction(state, action);
      if (result.xpGained === 0 && result.newBadges.length === 0) return result;
      setState(result.state);
      saveQuest(result.state);
      if (result.xpGained > 0) {
        pushToast({
          xp: result.xpGained,
          leveledUp: result.leveledUp,
          title: result.level.title,
        });
      }
      for (const badge of result.newBadges) {
        pushToast({ xp: 0, badge });
      }
      return result;
    },
    [ready, state, pushToast]
  );

  const value = useMemo(
    () => ({ state, level, award, hudOpen, setHudOpen }),
    [state, level, award, hudOpen]
  );

  return (
    <QuestContext.Provider value={value}>
      {children}
      <QuestHUD
        level={level}
        state={state}
        open={hudOpen}
        onToggle={() => setHudOpen((v) => !v)}
      />
      <QuestToasts toasts={toasts} />
    </QuestContext.Provider>
  );
}

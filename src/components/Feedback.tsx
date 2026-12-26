import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

type Tone = 'success' | 'error' | 'warning';
type Question = { title: string; body: string; action: string; destructive?: boolean };
type Feedback = {
  notify: (message: string, tone?: Tone) => void;
  confirm: (question: Question) => Promise<boolean>;
};

const Context = createContext<Feedback | null>(null);

export function useFeedback() {
  const feedback = useContext(Context);
  if (!feedback) throw new Error('Missing FeedbackProvider');
  return feedback;
}

const styles = {
  success: 'border-safe-border bg-safe-soft text-safe-hover',
  warning: 'border-warn-border bg-warn-soft text-warn',
  error: 'border-danger-border bg-danger-soft text-danger-hover',
};

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useApp();
  const [notice, setNotice] = useState<{ message: string; tone: Tone } | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const answer = useRef<((ok: boolean) => void) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const notify = useCallback<Feedback['notify']>((message, tone = 'success') => {
    setNotice({ message, tone });
  }, []);

  const confirm = useCallback<Feedback['confirm']>((options) => {
    if (answer.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      answer.current = resolve;
      setQuestion(options);
    });
  }, []);

  function finish(ok: boolean) {
    dialog.current?.close();
    setQuestion(null);
    answer.current?.(ok);
    answer.current = null;
  }

  useEffect(() => {
    if (question) dialog.current?.showModal();
  }, [question]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), notice.tone === 'success' ? 4000 : 8000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const value = useMemo(() => ({ notify, confirm }), [notify, confirm]);
  return (
    <Context.Provider value={value}>
      {children}
      {notice && (
        <div className={`fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] mx-auto flex max-w-md items-center gap-3 rounded-2xl border p-3 pl-4 shadow-lg lg:bottom-6 ${styles[notice.tone]}`}>
          {notice.tone === 'success' ? <CheckCircle2 aria-hidden className="size-5 shrink-0" /> : <AlertTriangle aria-hidden className="size-5 shrink-0" />}
          <p role={notice.tone === 'success' ? 'status' : 'alert'} className="min-w-0 flex-1 break-words text-sm font-semibold">{notice.message}</p>
          <button type="button" aria-label={t.dismiss} onClick={() => setNotice(null)} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-black/5">
            <X className="size-4" />
          </button>
        </div>
      )}
      {question && (
        <dialog
          ref={dialog}
          aria-labelledby="confirm-title"
          aria-describedby="confirm-body"
          onKeyDown={(event) => event.stopPropagation()}
          onCancel={(event) => { event.preventDefault(); finish(false); }}
          className="fixed m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-6 text-ink shadow-xl backdrop:bg-obsidian/60 backdrop:backdrop-blur-sm"
        >
          <h2 id="confirm-title" className="text-xl font-extrabold text-obsidian">{question.title}</h2>
          <p id="confirm-body" className="mt-3 text-sm leading-relaxed whitespace-pre-line break-words text-ink-muted">{question.body}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2 text-sm font-bold">
            <button type="button" onClick={() => finish(false)} className="min-h-11 rounded-xl border border-line px-4 hover:bg-canvas">{t.cancel}</button>
            <button type="button" onClick={() => finish(true)} className={`min-h-11 rounded-xl px-5 text-white ${question.destructive ? 'bg-danger-hover' : 'bg-brand-hover'}`}>{question.action}</button>
          </div>
        </dialog>
      )}
    </Context.Provider>
  );
}

'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icon';
import { useT } from '@/lib/i18n/locale-context';

type Item = { q: string; a: string };
type Msg = { i: number; done: boolean };

const TYPING_MS = 750;
const START: Msg[] = [{ i: 0, done: true }]; // the window opens with one answer, never empty

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Home-page FAQ as a chat with the salon. Each question is a toggle: tap it
 * and it is sent as the guest's message, the salon "types" for a moment and
 * the answer pops in; tap it again to take it out of the chat. "Clear" in the
 * chat header empties it. Anything not covered goes to WhatsApp.
 */
export function FaqChat({ items, heading, more, whatsapp }: {
  items: Item[];
  heading: ReactNode;
  more: ReactNode;
  /** wa.me link, or null when no number is set */
  whatsapp: string | null;
}) {
  const tr = useT();
  const id = useId();
  const [log, setLog] = useState<Msg[]>(START);
  const body = useRef<HTMLDivElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const lastAdded = useRef<number | null>(null);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // The chat has its own WhatsApp button, so the floating one steps aside
  // while the chat window is on screen (it would cover the chat's footer).
  useEffect(() => {
    const w = win.current;
    if (!w || !whatsapp) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => root.classList.toggle('faq-chat-in-view', !!e?.isIntersecting), { threshold: 0.25 });
    io.observe(w);
    return () => { io.disconnect(); root.classList.remove('faq-chat-in-view'); };
  }, [whatsapp]);

  // After a question is added: scroll the chat to it, and on phones bring the
  // chat window into view if the list pushed it below the screen.
  // The chat keeps following until that answer has arrived (it is taller than the typing dots).
  useEffect(() => {
    const i = lastAdded.current;
    if (i == null) return;
    const smooth = reducedMotion() ? 'auto' : 'smooth';
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: smooth });
    const entry = log.find((m) => m.i === i);
    if (!entry || entry.done) lastAdded.current = null;
    if (!entry?.done || reducedMotion()) {
      const w = win.current;
      if (w && w.getBoundingClientRect().bottom > window.innerHeight) w.scrollIntoView({ block: 'end', behavior: smooth });
    }
  }, [log]);

  function toggle(i: number) {
    if (log.some((m) => m.i === i)) { if (lastAdded.current === i) lastAdded.current = null; setLog((prev) => prev.filter((m) => m.i !== i)); return; }
    const instant = reducedMotion();
    lastAdded.current = i;
    setLog((prev) => [...prev, { i, done: instant }]);
    if (!instant) {
      timers.current.push(window.setTimeout(() => {
        setLog((prev) => prev.map((m) => (m.i === i ? { ...m, done: true } : m)));
      }, TYPING_MS));
    }
  }

  function clear() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    lastAdded.current = null;
    setLog([]);
  }

  const asked = new Set(log.map((m) => m.i));
  const newest = log.at(-1)?.i;

  return (
    <div className="vfaq">
      <div className="vfaq__side home-reveal">
        {heading}
        <p className="vfaq__lead">{tr('Tap a question to ask it. Tap it again to take it back.')}</p>
        <div className="vfaq__list" role="group" aria-label={tr('Questions')}>
          {items.map((item, i) => {
            const on = asked.has(i);
            return (
              <button type="button" key={item.q} aria-pressed={on} aria-controls={`${id}-log`}
                className={`vfaq__q${on ? ' is-on' : ''}${newest === i ? ' is-newest' : ''}`} onClick={() => toggle(i)}>
                <span className="vfaq__q-text">{item.q}</span>
                <span className="vfaq__q-ic" aria-hidden="true"><Icon name={on ? 'xmark' : 'plus'} size={14} /></span>
              </button>
            );
          })}
        </div>
        {more}
      </div>

      <div className="vfaq__window home-reveal" ref={win}>
        <div className="vfaq__head">
          <span className="vfaq__avatar" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" />
          </span>
          <span className="vfaq__who"><b>Vero Salon</b><small>{tr('Pasyala & Kaleliya')}</small></span>
          <button type="button" className="vfaq__clear" onClick={clear} disabled={log.length === 0}>
            <Icon name="sync" size={14} />{tr('Clear')}
          </button>
        </div>

        <div className="vfaq__body" ref={body} id={`${id}-log`} role="log" aria-live="polite">
          <div className="vfaq__reply">
            <span className="vfaq__avatar vfaq__avatar--sm" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="" />
            </span>
            <p className="vfaq__msg vfaq__msg--salon vfaq__msg--hello">{tr('Hi! What would you like to know? Pick a question and we’ll answer it here.')}</p>
          </div>
          {log.map((m) => {
            const item = items[m.i];
            if (!item) return null;
            return (
              <div className="vfaq__pair" key={m.i}>
                <p className="vfaq__msg vfaq__msg--me">{item.q}</p>
                <div className="vfaq__reply">
                  <span className="vfaq__avatar vfaq__avatar--sm" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.png" alt="" />
                  </span>
                  {m.done
                    ? <p className="vfaq__msg vfaq__msg--salon">{item.a}</p>
                    : <p className="vfaq__msg vfaq__msg--salon vfaq__typing" aria-label={tr('Vero Salon is typing')}><i /><i /><i /></p>}
                </div>
              </div>
            );
          })}
        </div>

        <div className="vfaq__foot">
          <span>{tr('Didn’t find your answer?')}</span>
          {whatsapp && (
            <a className="vfaq__wa" href={whatsapp} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
              {tr('Ask on WhatsApp')}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

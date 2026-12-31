'use client';
import { useEffect, useRef, useState } from 'react';
import { WhatsAppIcon } from '@/components/ui/brand-icons';
import { Icon } from '@/components/ui/icon';
import { faqs } from '@/lib/salon-content';
import { t } from '@/lib/i18n/translations';
import { SupportLine } from '@/components/site/support-line';

const QUESTIONS = [
  { q: 'Are the prices final?', a: 'Prices are shown up front and confirmed before we start.' },
  { q: 'How do I change or cancel a booking?', a: 'Call or message us at least 2 hours before your visit. It is free.' },
  ...['Is a deposit required to book?', 'Which salon can I book online?', 'Do you take walk-ins?', 'Where can I park?'].flatMap((q) => faqs(true).find((f) => f.q === q) ?? []),
];

const SHOWN = 5000;

/** The "Need help?" tooltip: once soon after the page opens, then a few more times when nothing has moved for a while. */
function useCloud() {
  const [cloud, setCloud] = useState(false);
  const stop = useRef(() => {});
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let left = 4;
    let open = false;
    const wait = (ms: number) => { clearTimeout(timer); timer = setTimeout(show, ms); };
    const idle = () => { if (left > 0) wait(20000 + Math.random() * 20000); };
    function show() {
      left -= 1; open = true; setCloud(true);
      timer = setTimeout(() => { open = false; setCloud(false); idle(); }, SHOWN);
    }
    // moving about starts the wait again, but never cuts short a cloud or the first one
    const busy = () => { if (!open && left < 4) idle(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    const off = () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, busy, true)); };
    events.forEach((e) => window.addEventListener(e, busy, { capture: true, passive: true }));
    stop.current = () => { off(); setCloud(false); };
    wait(1500);
    return off;
  }, []);
  return [cloud, stop] as const;
}

/** "Need help?", floating at the bottom right of the booking page: quick answers, WhatsApp with the visit so far already typed, and the phone. */
export function BookingHelp({ phone, visit, locale }: { phone: string; visit?: { services: string[]; when: string | null }; locale: string }) {
  const box = useRef<HTMLDialogElement>(null);
  const [cloud, stopCloud] = useCloud();
  const digits = phone.replace(/\D/g, '');
  const text = [
    t('Hi Vero Salon, I need help with my booking.', locale),
    visit?.services.length ? `${t('Services', locale)}: ${visit.services.join(', ')}` : '',
    visit?.when ? `${t('When', locale)}: ${visit.when}` : '',
  ].filter(Boolean).join('\n');
  return (
    <>
      {/* once they know where help is, the cloud stays away */}
      <button type="button" className={`vbook__help${cloud ? ' is-cloud' : ''}`} aria-haspopup="dialog" aria-label={t('Need help?', locale)} onClick={() => { stopCloud.current(); box.current?.showModal(); }}>
        <span aria-hidden="true">{t('Need help?', locale)}</span><Icon name="chat" size={24} />
      </button>
      {/* a click beside the panel lands on the dialog itself */}
      <dialog className="vhelp" ref={box} aria-labelledby="vhelp-title" onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}>
        <div className="vhelp__in">
          <header><h2 id="vhelp-title">{t('Need help?', locale)}</h2><button type="button" className="vbook__close" aria-label={t('Close', locale)} onClick={() => box.current?.close()}><Icon name="xmark" size={18} /></button></header>
          <div className="vhelp__qs">
            {QUESTIONS.map(({ q, a }) => <details key={q} name="booking-help"><summary>{t(q, locale)}<Icon name="chevron" size={16} /></summary><p>{t(a, locale)}</p></details>)}
          </div>
          <footer>
            <p>{t(visit?.services.length ? 'Ask us anything. Your chosen services are added to the message.' : 'Something else? Ask us anything.', locale)}</p>
            <a className="home-btn vhelp__wa" href={`https://wa.me/${digits.replace(/^0/, '94')}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={19} />{t('Ask on WhatsApp', locale)}</a>
            <a className="home-btn home-btn--ghost" href={`tel:${digits}`}><Icon name="phone" size={17} />{phone}</a>
            <SupportLine locale={locale} />
          </footer>
        </div>
      </dialog>
    </>
  );
}

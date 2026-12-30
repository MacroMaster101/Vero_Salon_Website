'use client';
import { useState } from 'react';
import { BookingsTable, type BookingRow } from '@/components/admin/bookings-table';
import { useT } from '@/lib/i18n/locale-context';
import type { StripDay } from '@/lib/admin/home';

/** The next seven days as buttons over one bookings list, plus everything, later, and what is still open from yesterday. */
export function VisitBoard({ visits, days }: { visits: (BookingRow & { dayKey: string })[]; days: StripDay[] }) {
  const tr = useT();
  const [first, last] = [days[0], days[days.length - 1]];
  const open = visits.filter((v) => !!first && v.dayKey < first.key && v.status === 'confirmed');
  const coming = visits.filter((v) => !first || v.dayKey >= first.key);
  const [picked, setPicked] = useState(first && first.count > 0 ? first.key : open.length > 0 ? 'open' : 'all');
  const later = visits.filter((v) => !!last && v.dayKey > last.key);
  const shown = picked === 'all' ? coming : picked === 'open' ? open : picked === 'later' ? later : visits.filter((v) => v.dayKey === picked);

  return (
    <section className="avisits">
      <div className="avisits__head">
        <h2>{tr('Visits')}</h2>
        <div className="avisits__more" role="group" aria-label={tr('Show visits')}>
          {[...(open.length > 0 || picked === 'open' ? [{ id: 'open', label: 'Yesterday, not finished', n: open.length }] : []), { id: 'all', label: 'All coming', n: coming.length }, { id: 'later', label: 'After this week', n: later.length }].map((x) => (
            <button key={x.id} type="button" aria-pressed={picked === x.id} onClick={() => setPicked(x.id)}>{tr(x.label)} <span>{x.n}</span></button>
          ))}
        </div>
      </div>
      <div className="astrip" role="group" aria-label={tr('Pick a day')}>
        {days.map((d, i) => (
          <button key={d.key} type="button" aria-pressed={picked === d.key} className={d.count ? 'has' : undefined} onClick={() => setPicked(d.key)}>
            <small>{i === 0 ? tr('Today') : d.name}</small>
            <b>{d.num}</b>
            <span>{d.closed ? tr('Closed') : d.count === 0 ? tr('None') : d.count === 1 ? tr('1 visit') : `${d.count} ${tr('visits')}`}</span>
          </button>
        ))}
      </div>
      {/* always mounted, so new bookings appear by themselves on an empty day too */}
      <div className={shown.length === 0 ? 'avisits__list is-empty' : 'avisits__list'}>
        <BookingsTable bookings={shown} empty={{ icon: 'calendar', title: picked === 'all' ? 'No visits booked yet' : picked === 'later' ? 'Nothing booked after this week.' : picked === 'open' ? 'All done.' : 'No visits on this day.' }} />
      </div>
    </section>
  );
}

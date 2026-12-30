'use client';
import { forwardRef, useRef, useImperativeHandle, useEffect, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { bookingDetailsSchema, type BookingDetails } from '@/lib/validators';
import type { BookingPrefill } from './booking-provider';
import { useAuthPopup } from '@/components/auth/auth-popup';
import { Icon } from '@/components/ui/icon';
import { PhoneInput } from '@/components/ui/phone-input';
import { t } from '@/lib/i18n/translations';
import { useDragScroll } from '@/lib/use-drag-scroll';

// Form-input shape: `notes` is optional at input (zod `.default('')`).
type DetailsInput = z.input<typeof bookingDetailsSchema>;

/** Common notes: a tap adds one to the note, another tap takes it out. */
const NOTES = ['First visit', 'Just a trim', 'Keep the length', 'Sensitive skin', 'Coming with a child', 'Please suggest a style'];
const NOTE_MAX = 500;
const noteAt = (label: string) => new RegExp(`(^|, )${label}(?=,|$)`);

export interface StepDetailsHandle {
  /** Validate the form; resolves to typed values, or null if invalid. */
  validate: () => Promise<BookingDetails | null>;
}

export const StepDetails = forwardRef<
  StepDetailsHandle,
  { prefill?: BookingPrefill | null; signIn?: string; onValidityChange?: (valid: boolean) => void; active?: boolean; onSubmit?: () => void; locale?: string }
>(function StepDetails({ prefill, signIn, onValidityChange, active = true, onSubmit, locale = 'en' }, ref) {
  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    setFocus,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<DetailsInput>({
    resolver: zodResolver(bookingDetailsSchema),
    mode: 'onTouched', // nobody is told off in the middle of typing
    // Signed-in users start with their saved details; everything stays editable.
    defaultValues: {
      name: prefill?.name ?? '',
      phone: prefill?.phone ?? '',
      email: prefill?.email ?? '',
      notes: '',
    },
  });

  useEffect(() => {
    onValidityChange?.(isValid);
  }, [isValid, onValidityChange]);

  // Signed in or signed up in the pop-up: their details go in, and anything the account lacks stays as typed.
  const popup = useAuthPopup();
  const known = prefill ?? popup.newcomer;
  const chips = useRef<HTMLDivElement>(null);
  useDragScroll(chips);
  const filled = useRef(prefill?.email);
  useEffect(() => {
    if (!known || filled.current === known.email) return;
    filled.current = known.email;
    for (const field of ['name', 'phone', 'email'] as const) if (known[field]) setValue(field, known[field], { shouldValidate: true });
  }, [known, setValue]);

  useImperativeHandle(ref, () => ({
    async validate() {
      const ok = await trigger(undefined, { shouldFocus: true });
      if (!ok) return null;
      const parsed = bookingDetailsSchema.safeParse(getValues());
      return parsed.success ? parsed.data : null;
    },
  }));

  // signed in: their own details, or a visit for someone else (the email stays theirs)
  const [other, setOther] = useState(false);
  function bookFor(someoneElse: boolean) {
    setOther(someoneElse);
    setValue('name', someoneElse ? '' : prefill?.name ?? '', { shouldValidate: !someoneElse });
    setValue('phone', someoneElse ? '' : prefill?.phone ?? '', { shouldValidate: !someoneElse && !!prefill?.phone });
    if (someoneElse) { clearErrors(); setFocus('name'); }
  }
  const typed = useWatch({ control });
  const fine = (field: 'name' | 'phone' | 'email') => bookingDetailsSchema.shape[field].safeParse(typed[field] ?? '').success;
  const tick = (field: 'name' | 'phone' | 'email') => fine(field) && <span className="vbk__ok" aria-hidden="true"><Icon name="check" size={14} /></span>;
  const notes = typed.notes ?? '';
  function toggleNote(label: string) {
    const next = noteAt(label).test(notes) ? notes.replace(noteAt(label), '').replace(/^, /, '')
      : notes.trim() ? `${notes.trimEnd().replace(/,$/, '')}, ${label}` : label;
    if (next.length <= NOTE_MAX) setValue('notes', next, { shouldDirty: true });
  }

  return (
    <form className="vbk__form" noValidate onSubmit={(e) => { e.preventDefault(); onSubmit?.(); }}>
      <section aria-labelledby="vbk-you">
        <header><span className="vbk__cal-icon" aria-hidden="true"><Icon name="user" size={20} /></span><h2 id="vbk-you">{t('Who is coming?', locale)}</h2></header>
        {prefill ? (
          <div className="vbk__for" role="group" aria-labelledby="vbk-you">
            {[false, true].map((o) => <button key={String(o)} type="button" aria-pressed={other === o} disabled={!active} onClick={() => { if (other !== o) bookFor(o); }}>{t(o ? 'Someone else' : 'Me', locale)}</button>)}
          </div>
        ) : signIn && (
          <p className="vbk__signin"><Icon name="user" size={19} />{t('Have an account?', locale)} <a href={signIn} onClick={popup.open}>{t('Sign in and we fill this in', locale)}</a></p>
        )}
        <div className={`field${errors.name ? ' invalid' : ''}`}>
          <label htmlFor="i-name">{t('Full name', locale)}</label>
          <div className="vbk__input">
            <Icon name="user" size={19} />
            <input
              id="i-name" type="text" placeholder={t('e.g. Nimal Perera', locale)} autoComplete="name" required
              className={errors.name ? 'err' : ''} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined}
              disabled={!active} {...register('name')}
            />
            {tick('name')}
          </div>
          <div className="msg" id="e-name">{t(errors.name?.message ?? 'Please enter your name', locale)}</div>
        </div>
        <div className={`field${errors.phone ? ' invalid' : ''}`}>
          <label htmlFor="i-phone">{t('Mobile number', locale)}</label>
          <div className="vbk__input">
            <Controller
              name="phone" control={control}
              render={({ field }) => (
                <PhoneInput {...field} id="i-phone" required className={errors.phone ? 'err' : ''} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} disabled={!active} />
              )}
            />
            {tick('phone')}
          </div>
          <div className="msg" id="e-phone">{t('Enter 9 digits, like 77 123 4567', locale)}</div>
        </div>
        <div className={`field${errors.email ? ' invalid' : ''}`}>
          <label htmlFor="i-email">{t('Email', locale)}</label>
          <div className="vbk__input">
            <Icon name="mail" size={19} />
            <input
              id="i-email" type="email" placeholder="you@email.com" autoComplete="email" required
              className={errors.email ? 'err' : ''} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'e-email' : 'h-email'}
              disabled={!active} {...register('email')}
            />
            {tick('email')}
          </div>
          <div className="msg" id="e-email">{t(errors.email?.message ?? 'Please enter your email', locale)}</div>
          {!errors.email && <p className="vbk__tip" id="h-email">{t('Your confirmation comes here, and a reminder on the morning of your visit.', locale)}</p>}
        </div>
      </section>
      <section className="vbk__wish" aria-labelledby="vbk-note">
        <header>
          <span className="vbk__cal-icon" aria-hidden="true"><Icon name="snip" size={20} /></span>
          <h2 id="vbk-note"><label htmlFor="i-notes">{t('Notes for your stylist', locale)}</label> <span className="vbk__opt">{t('(optional)', locale)}</span></h2>
        </header>
        <div className="vbk__chips" ref={chips} role="group" aria-labelledby="vbk-note">
          {NOTES.map((n) => {
            const label = t(n, locale);
            const on = noteAt(label).test(notes);
            return <button key={n} type="button" aria-pressed={on} disabled={!active} onClick={() => toggleNote(label)}><Icon name={on ? 'check' : 'plus'} size={14} />{label}</button>;
          })}
        </div>
        <div className="field">
          <textarea id="i-notes" rows={3} maxLength={NOTE_MAX} placeholder={t('Shoulder length, keep the layers, a warm brown…', locale)} disabled={!active} {...register('notes')} />
        </div>
      </section>
      {/* Enter in a field sends the form, like the button beside it */}
      <button type="submit" hidden />
    </form>
  );
});

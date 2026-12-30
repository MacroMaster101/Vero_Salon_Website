'use client';
import { useId, useState, type ComponentProps } from 'react';
import { useTypedEarly } from '@/lib/use-typed-early';
import { slPhoneLocal } from '@/lib/validators';
import { FlagLk } from './flag-lk';

/** Sri Lankan mobile box: the flag and +94 are fixed, the person types the nine digits after it.
 *  `value` may be any saved form (0XX or +94XX); `onChange` gives the site's usual 0XXXXXXXXX. */
export function PhoneInput({ value, onChange, onBlur, className = '', ...input }: Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  value: string; onChange: (phone: string) => void;
}) {
  const dialId = useId();
  // Spaces are tidied only when nobody is typing, so the cursor never jumps.
  const [typing, setTyping] = useState(false);
  const local = slPhoneLocal(value);
  const digits = local.replace(/[\s-]/g, '');
  const tidy = /^\d{9}$/.test(digits) ? digits.replace(/^(..)(...)/, '$1 $2 ') : local;
  const shown = typing ? local : tidy;
  const take = (typed: string) => { const next = slPhoneLocal(typed); onChange(next && `0${next}`); };
  const box = useTypedEarly(shown, take);
  return (
    <div className="phone">
      <div className="phone__dial" id={dialId}><FlagLk />+94</div>
      <input
        autoComplete="tel" placeholder="77 123 4567" {...input} ref={box} type="tel" inputMode="tel" className={`phone__input ${className}`}
        value={shown}
        onChange={(e) => { setTyping(true); take(e.target.value); }}
        onBlur={(e) => { setTyping(false); onBlur?.(e); }}
        aria-describedby={[dialId, input['aria-describedby']].filter(Boolean).join(' ')}
      />
    </div>
  );
}

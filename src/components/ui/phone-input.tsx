'use client';
import { useId, useState, type ComponentProps } from 'react';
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
  return (
    <div className="phone">
      <div className="phone__dial" id={dialId}><FlagLk />+94</div>
      <input
        autoComplete="tel" placeholder="77 123 4567" {...input} type="tel" inputMode="tel" className={`phone__input ${className}`}
        value={typing ? local : tidy}
        onChange={(e) => { setTyping(true); const next = slPhoneLocal(e.target.value); onChange(next && `0${next}`); }}
        onBlur={(e) => { setTyping(false); onBlur?.(e); }}
        aria-describedby={[dialId, input['aria-describedby']].filter(Boolean).join(' ')}
      />
    </div>
  );
}

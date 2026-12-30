'use client';
import { useState, type ReactNode } from 'react';
import { PhoneInput } from '@/components/ui/phone-input';
import { t } from '@/lib/i18n/translations';
import { useTypedEarly } from '@/lib/use-typed-early';
import { slLankaPhone } from '@/lib/validators';

type Props = { id: string; value: string; onChange: (v: string) => void; locale: string };
type BoxProps = { id: string; required: true; title: string; onBlur: () => void; 'aria-invalid'?: true; 'aria-describedby'?: string };

/** A box that says what is wrong once the person leaves it, not while typing. */
function CheckedField({ id, label, hint, wrong, children }: { id: string; label: string; hint: string; wrong: boolean; children: (box: BoxProps) => ReactNode }) {
  const [left, setLeft] = useState(false);
  const bad = left && wrong;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, required: true, title: hint, onBlur: () => setLeft(true), 'aria-invalid': bad || undefined, 'aria-describedby': bad ? `${id}-hint` : undefined })}
      {bad && <p className="vauth__hint" id={`${id}-hint`} role="status">{hint}</p>}
    </div>
  );
}

export function EmailField({ id, value, onChange, locale }: Props) {
  const box = useTypedEarly(value, onChange);
  const wrong = value !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.trim());
  return (
    <CheckedField id={id} wrong={wrong} label={t('Email', locale)} hint={t('Enter your full email, like you@example.com', locale)}>
      {(props) => (
        <input
          {...props} ref={box} name="email" type="email" maxLength={200} inputMode="email" autoComplete="email" placeholder="you@example.com"
          pattern="[^@\s]+@[^@\s]+\.[^@\s]+" value={value} onChange={(e) => onChange(e.target.value)}
        />
      )}
    </CheckedField>
  );
}

export function PhoneField({ id, value, onChange, locale }: Props) {
  const wrong = value !== '' && !slLankaPhone.safeParse(value).success;
  return (
    <>
      <CheckedField id={id} wrong={wrong} label={t('Mobile number', locale)} hint={t('Enter 9 digits, like 77 123 4567', locale)}>
        {(box) => <PhoneInput {...box} pattern="([\s\-]*[0-9]){9}\s*" value={value} onChange={onChange} />}
      </CheckedField>
      <input type="hidden" name="phone" value={value} />
    </>
  );
}

'use client';
import { useRef, useState, useTransition } from 'react';
import { uploadImage } from '@/lib/admin/upload';
import { isSmallPhoto, shrinkPhoto } from '@/lib/shrink-photo';
import { useT } from '@/lib/i18n/locale-context';
import { useWebDev } from '@/components/admin/use-web-dev';
import { Icon } from '@/components/ui/icon';

// Only preview typed values that are a site-relative path or an http(s) URL.
function previewSrc(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  if (v.startsWith('/') && !v.startsWith('//')) return encodeURI(v);
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

/** The upload behind every photo box: picks a file, makes it smaller, sends it, keeps the address. */
export function useImageUpload(defaultValue?: string | null) {
  const tr = useT();
  const [url, setUrl] = useState(defaultValue ?? '');
  const [error, setError] = useState<string | null>(null);
  const [small, setSmall] = useState(false); // too few pixels to look sharp: said, not refused
  const [pending, start] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  function onPick() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setError(null);
    setSmall(false);
    start(async () => {
      const fd = new FormData();
      fd.set('file', await shrinkPhoto(file));
      const res = await uploadImage(fd).catch(() => ({ error: 'Upload failed. Please try again.' }));
      if ('error' in res) setError(tr(res.error));
      else { setUrl(res.url); setSmall(await isSmallPhoto(file)); }
    });
  }
  const clear = () => { setUrl(''); setSmall(false); if (fileRef.current) fileRef.current.value = ''; };
  return { url, setUrl, clear, error, small, pending, input: { ref: fileRef, type: 'file', accept: 'image/*', onChange: onPick, disabled: pending } as const };
}

/** Shown under a photo that was saved but has few pixels. */
export function SmallPhotoNote() {
  const tr = useT();
  return <p className="ahint" role="status">{tr('This photo is small, so it may look soft on big screens. Use a bigger one if you have it.')}</p>;
}

/** While the photo is on its way the form can't be saved without it. */
export function UploadGuard() {
  const tr = useT();
  return <input className="sr-only" tabIndex={-1} aria-hidden="true" required value="" onChange={() => {}}
    ref={(el) => el?.setCustomValidity(tr('The photo is still uploading. Please wait a moment.'))} />;
}

export function ImageField({ name, label = 'Image', defaultValue = '', required = false }: { name: string; label?: string; defaultValue?: string | null; required?: boolean }) {
  const tr = useT();
  const { url, setUrl, clear, error, small, pending, input } = useImageUpload(defaultValue);
  const preview = previewSrc(url);
  const dev = useWebDev();

  return (
    <div className="afield aimg">
      <span className="alabel">{tr(label)}{required ? <span className="areq" aria-hidden="true" /> : <span className="aopt">{tr('Optional')}</span>}</span>
      <div className="aimg__row">
        <span className={`aimg__preview${preview ? '' : ' is-empty'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {preview ? <img src={preview} alt="" /> : <Icon name="image" size={22} />}
          {pending && <span className="aimg__busy" aria-hidden="true" />}
        </span>
        <div className="aimg__ctl">
          <div className="aimg__btns">
            <label className="afm-soft aimg__pick">
              <Icon name="image" size={15} />
              <span>{pending ? tr('Uploading…') : tr(preview ? 'Replace photo' : 'Upload photo')}</span>
              <input {...input} />
            </label>
            {url && (
              <button type="button" className="afm-icon afm-icon--danger" onClick={clear}
                aria-label={tr('Remove photo')} title={tr('Remove photo')}>
                <Icon name="trash" size={15} />
              </button>
            )}
          </div>
          <p className="aimg__hint">{tr('Any photo from your phone works. It is made smaller by itself.')}</p>
          {dev
            ? <input className="ainput aimg__url" name={name} value={url} onChange={(e) => setUrl(e.target.value)} aria-label={tr('Image link')} placeholder={tr('or paste an image link (https://…)')} />
            : <input type="hidden" name={name} value={url} />}
        </div>
      </div>
      {pending && <UploadGuard />}
      {small && <SmallPhotoNote />}
      {error && <p className="astatus astatus--err">{error}</p>}
    </div>
  );
}

'use client';
import { useRef, useState } from 'react';
import { createVideoUpload } from '@/lib/admin/upload';
import { createClient } from '@/lib/supabase/client';
import { useT } from '@/lib/i18n/locale-context';
import { Icon } from '@/components/ui/icon';

/* Optional video for a lookbook item. The file goes from the browser straight
   to storage through a one-time signed link (createVideoUpload), because a
   video is too big for a server action. The form only carries the public URL.
   had_video tells the save action a video may need clearing. */
export function VideoField({ name, label = 'Video', defaultValue = '' }: { name: string; label?: string; defaultValue?: string | null }) {
  const tr = useT();
  const [url, setUrl] = useState(defaultValue ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onPick() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const ticket = await createVideoUpload(file.type, file.size);
      if ('error' in ticket) { setError(tr(ticket.error)); return; }
      const { error: upErr } = await createClient().storage.from('media').uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
      if (upErr) { setError(tr('Upload failed. Please try again.')); return; }
      setUrl(ticket.url);
    } catch {
      setError(tr('Upload failed. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="afield aimg">
      <span className="alabel">{tr(label)}<span className="aopt">{tr('Optional')}</span></span>
      <div className="aimg__row">
        <span className={`aimg__preview${url ? '' : ' is-empty'}`}>
          {url ? <video src={url} muted playsInline preload="metadata" /> : <Icon name="image" size={22} />}
          {busy && <span className="aimg__busy" aria-hidden="true" />}
        </span>
        <div className="aimg__ctl">
          <div className="aimg__btns">
            <label className="afm-soft aimg__pick">
              <Icon name="plus" size={15} />
              <span>{busy ? tr('Uploading…') : tr(url ? 'Replace video' : 'Upload video')}</span>
              <input ref={fileRef} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={onPick} disabled={busy} />
            </label>
            {url && (
              <button type="button" className="afm-icon afm-icon--danger" onClick={() => { setUrl(''); if (fileRef.current) fileRef.current.value = ''; }}
                aria-label={tr('Remove video')} title={tr('Remove video')}>
                <Icon name="trash" size={15} />
              </button>
            )}
          </div>
          <p className="aimg__hint">{tr('MP4, WEBM or MOV, up to 50 MB. Shown in the look’s popup; the photo stays as its cover.')}</p>
        </div>
      </div>
      {/* while the file is on its way the form can't be saved without it */}
      {busy && <input className="sr-only" tabIndex={-1} aria-hidden="true" required value="" onChange={() => {}}
        ref={(el) => el?.setCustomValidity(tr('The video is still uploading. Please wait a moment.'))} />}
      <input type="hidden" name={name} value={url} />
      {defaultValue && <input type="hidden" name="had_video" value="1" />}
      {error && <p className="astatus astatus--err">{error}</p>}
    </div>
  );
}

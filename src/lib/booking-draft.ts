/** What someone has chosen so far, kept in this tab so a refresh doesn't lose it. Never their name, phone or email. */
export type BookingDraft = { step: number; serviceIds: string[]; stylistId: string | null; day: string | null; time: string | null };

const KEY = 'vero-booking';

export function readDraft(): BookingDraft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Partial<BookingDraft> | null;
    if (!d || !Array.isArray(d.serviceIds)) return null;
    const text = (v: unknown) => (typeof v === 'string' ? v : null);
    return { step: Number(d.step) || 0, serviceIds: d.serviceIds.filter((x) => typeof x === 'string'), stylistId: text(d.stylistId), day: text(d.day), time: text(d.time) };
  } catch { return null; }
}

export function saveDraft(draft: BookingDraft | null) {
  try {
    if (draft && draft.serviceIds.length > 0) sessionStorage.setItem(KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(KEY);
  } catch { /* storage blocked: a refresh simply starts over */ }
}

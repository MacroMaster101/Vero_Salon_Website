type DbError = { code?: string; message: string };

/** What went wrong with a save, in words the salon understands. The database's own words go to the log. */
export function saveProblem(error: DbError): string {
  console.error('[save]', error.code ?? '', error.message);
  if (error.code === '23503') return 'Something else still uses this, or it is already gone. Refresh the page.';
  if (error.code === '23505') return 'That one is already there.';
  if (error.code === '23514' || error.code === '22001' || error.code === '22003') return 'One of the answers is too long or not allowed. Check the form.';
  if (error.code === '42501') return 'You are not allowed to make that change.';
  return 'Could not save that. Please try again.';
}

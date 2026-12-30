'use client';
import { useAccountModals } from '@/components/account/account-modals';
import { useT } from '@/lib/i18n/locale-context';

/** Opens the account window on Settings, where an account can be deleted. */
export function OpenSettings() {
  const { openModal } = useAccountModals();
  const tr = useT();
  return <button type="button" className="home-btn home-btn--ghost" onClick={() => openModal('settings')}>{tr('Open my settings')}</button>;
}

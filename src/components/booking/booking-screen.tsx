'use client';
import { useSyncExternalStore, type ComponentProps } from 'react';
import { BookingWizard } from './booking-wizard';

const never = () => () => {};

/**
 * Starts the booking again once in the browser, where what they had chosen
 * before a refresh can be read; the server can only send the first step.
 */
export function BookingScreen(props: Omit<ComponentProps<typeof BookingWizard>, 'resume'>) {
  const live = useSyncExternalStore(never, () => true, () => false);
  return <BookingWizard key={live ? 'live' : 'server'} resume={live} {...props} />;
}

'use client';
import { usePathname } from 'next/navigation';

/** The owner and the web dev share these forms. Slugs and image links are for the web dev only, who works in /admin.
    This only decides what is shown: the server actions check the role themselves. */
export const useWebDev = () => usePathname()?.startsWith('/admin') ?? false;

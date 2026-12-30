/** "Chrome on Windows" from what the browser calls itself. Order matters: Edge and Opera also say Chrome, and Chrome also says Safari. */
const BROWSERS: [RegExp, string][] = [
  [/Edg(e|A|iOS)?\//, 'Edge'], [/OPR\/|Opera/, 'Opera'], [/SamsungBrowser\//, 'Samsung Internet'], [/Firefox\/|FxiOS\//, 'Firefox'],
  [/Chrome\/|CriOS\//, 'Chrome'], [/Safari\//, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [[/iPhone/, 'iPhone'], [/iPad/, 'iPad'], [/Android/, 'Android'], [/Windows/, 'Windows'], [/Mac OS X|Macintosh/, 'Mac'], [/CrOS/, 'Chromebook'], [/Linux/, 'Linux']];

export type DeviceName = { browser: string | null; system: string | null; phone: boolean };
export function deviceName(agent: string | null): DeviceName {
  const find = (list: [RegExp, string][]) => list.find(([re]) => re.test(agent ?? ''))?.[1] ?? null;
  // the mobile app talks through the phone's own network library
  if (/okhttp|Expo|CFNetwork|Dart\//i.test(agent ?? '')) return { browser: 'Vero app', system: /CFNetwork/.test(agent!) ? 'iPhone' : /okhttp/.test(agent!) ? 'Android' : null, phone: true };
  const system = find(SYSTEMS);
  return { browser: find(BROWSERS), system, phone: system === 'iPhone' || system === 'iPad' || system === 'Android' };
}

/** A browser's name for itself, safe to pass on in a header. */
export const cleanAgent = (agent: string | null): string => (agent ?? '').replace(/[^\x20-\x7e]/g, '').slice(0, 300);

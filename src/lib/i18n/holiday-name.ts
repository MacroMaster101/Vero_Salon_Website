// Holiday names come from Google's Sri Lanka calendar (or are typed by staff) in
// English. On the Sinhala site the known ones are shown in Sinhala; anything
// else, such as "Staff outing", stays exactly as it was written.
const POYA: [RegExp, string][] = [
  [/duruthu/i, 'දුරුතු'], [/na[vw]am/i, 'නවම්'], [/m[ae]din/i, 'මැදින්'], [/\bbak\b/i, 'බක්'],
  [/[vw]esak/i, 'වෙසක්'], [/poson/i, 'පොසොන්'], [/esala/i, 'ඇසළ'], [/nikini/i, 'නිකිණි'],
  [/binara/i, 'බිනර'], [/\b[vw]ap\b/i, 'වප්'], [/\bill?\b/i, 'ඉල්'], [/unduvap/i, 'උඳුවප්'],
];

const OTHER: [RegExp, string][] = [
  [/christmas eve/i, 'නත්තල් දිනට පෙර දිනය'],
  [/christmas/i, 'නත්තල් දිනය'],
  [/pongal/i, 'තෛපොංගල් දිනය'],
  [/independence|national day/i, 'නිදහස් දිනය'],
  [/shi?va ?rath?ri|siva ?rath?ri/i, 'මහා ශිවරාත්‍රි දිනය'],
  [/new year.?s eve/i, 'අලුත් අවුරුද්දට පෙර දිනය'],
  [/sinhala.*new year|tamil.*new year/i, 'සිංහල හා දෙමළ අලුත් අවුරුදු දිනය'],
  [/new year/i, 'අලුත් අවුරුදු දිනය'],
  [/good friday/i, 'මහ සිකුරාදා'],
  [/\bmay day|labou?r day/i, 'මැයි දිනය'],
  [/fitr|ramazan|ramadan/i, 'ඊදුල් ෆිතර් (රාමසාන්) දිනය'],
  [/adha|ha(j|jj)i?\b/i, 'ඊදුල් අල්හා (හජ්) දිනය'],
  [/milad|prophet/i, 'නබිතුමාගේ උපන් දිනය'],
  [/deepa?vali|diwali/i, 'දීපාවලී දිනය'],
  [/^holiday$/i, 'නිවාඩු දිනය'],
];

export function holidayName(name: string, locale: string): string {
  if (locale !== 'si') return name;
  if (/poya|full moon|vesak|wesak/i.test(name)) {
    const month = POYA.find(([re]) => re.test(name))?.[1];
    if (month) {
      if (/\bafter\b|following/i.test(name)) return `${month} පෝයට පසු දිනය`;
      return `${/\badhi/i.test(name) ? 'අධි ' : ''}${month} පුර පසළොස්වක පෝය දිනය`;
    }
  }
  return OTHER.find(([re]) => re.test(name))?.[1] ?? name;
}

/** "077 369 9620" → "94773699620" (wa.me needs the country code, no "+" or "0"). */
export function whatsappNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 9) return null;
  if (digits.startsWith('94')) return digits;
  return `94${digits.replace(/^0/, '')}`;
}

// The one look every Vero Salon email shares: a black and red banner with the logo, a white
// card, the red button and a footer with the phone and the support address.
// Used by the booking emails (./templates) and the account emails (./auth-emails).
//
// Email rules: tables and inline styles (Outlook, Gmail), no web fonts, and nothing
// that only works with images on. The <style> block is only for phones and dark mode.
import { SUPPORT_EMAIL } from '@/lib/support';

/** Always the live site: an inbox can't load a picture or open a page from localhost. */
export const EMAIL_SITE = 'https://verosalon.lk';
const SALON_PHONE = '077 369 9620';
const SALON_TEL = '+94773699620';

const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const INK = '#111111', MUTED = '#5F5F5F', LINE = '#E6E6E6', PANEL = '#F6F6F6', RED = '#CC0000';

/** Names and notes come from people: escape them before they go in the HTML. */
export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** The same email as plain words. Gmail takes its inbox preview from this, so it starts at the title. */
export function plainText(html: string): string {
  return html
    .slice(html.indexOf('<h1'))
    .replace(/\s+/g, ' ')
    .replace(/<br>|<\/(?:h1|p|div|tr|table)>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/ +/g, ' ')
    .replace(/ ?\n[ \n]*/g, '\n')
    .trim();
}

// Everything below takes ready HTML: escape people's words with esc() first.

export const text = (html: string) =>
  `<p class="ink" style="margin:0 0 16px;text-align:center;${FONT};font-size:16px;line-height:1.6;color:${INK}">${html}</p>`;

export const small = (html: string) =>
  `<p class="muted" style="margin:0 0 12px;text-align:center;${FONT};font-size:14px;line-height:1.6;color:${MUTED}">${html}</p>`;

export const button = (href: string, label: string) =>
  `<table role="presentation" class="btn" align="center" cellpadding="0" cellspacing="0" border="0" style="margin:8px auto 24px"><tr>
    <td align="center" bgcolor="${RED}" style="background:${RED};border-radius:10px">
      <a href="${href}" style="display:block;padding:14px 28px;${FONT};font-size:16px;font-weight:700;line-height:1.25;color:#FFFFFF;text-decoration:none">${label}</a>
    </td></tr></table>`;

/** A one-time code, large enough to read across the room. */
export const code = (value: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr>
    <td class="panel" align="center" bgcolor="${PANEL}" style="background:${PANEL};border-radius:12px;padding:22px 16px">
      <span class="ink" style="font-family:Consolas,Menlo,monospace;font-size:32px;font-weight:700;letter-spacing:6px;color:${INK}">${value}</span>
    </td></tr></table>`;

/** Something to act on if it was not you. */
export const warning = (html: string) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px"><tr>
    <td class="warn" bgcolor="#FFF0F0" style="background:#FFF0F0;border-radius:10px;padding:14px 18px;text-align:center;${FONT};font-size:15px;line-height:1.6;color:#7A0000">${html}</td>
  </tr></table>`;

/** The booking as a ticket: the time first and largest, then the details under a tear line. */
export function ticket(t: { label: string; when: string; was?: string; struck?: boolean; rows: [string, string][] }): string {
  const rows = t.rows.map(([k, v], i) => {
    const gap = i ? 'padding-top:10px;' : '';
    return `<tr>
      <td class="muted" valign="top" style="${gap}padding-right:16px;${FONT};font-size:14px;line-height:1.5;color:${MUTED};white-space:nowrap">${k}</td>
      <td class="ink" valign="top" align="right" style="${gap}${FONT};font-size:15px;font-weight:600;line-height:1.45;color:${INK}">${v}</td>
    </tr>`;
  }).join('');
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="panel" bgcolor="${PANEL}" style="margin:8px 0 24px;background:${PANEL};border-radius:12px">
    <tr><td class="tear" align="center" style="padding:20px 22px;border-bottom:2px dashed #D0D0D0">
      <div class="muted" style="${FONT};font-size:14px;line-height:1.5;color:${MUTED}">${t.label}</div>
      <div class="ink when" style="${FONT};font-size:24px;font-weight:700;line-height:1.3;color:${INK}${t.struck ? ';text-decoration:line-through' : ''}">${t.when}</div>
      ${t.was ? `<div class="muted" style="margin-top:4px;${FONT};font-size:14px;line-height:1.5;color:${MUTED}">Before: <span style="text-decoration:line-through">${t.was}</span></div>` : ''}
    </td></tr>
    <tr><td style="padding:18px 22px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table></td></tr>
  </table>`;
}

export function emailPage(p: { title: string; preview: string; body: string; phone?: boolean }): string {
  const way = (what: string, href: string, label: string) =>
    `<td class="stack" width="50%" align="center" valign="top" style="padding:0 8px">
        <div class="muted" style="${FONT};font-size:13px;line-height:1.6;color:${MUTED}">${what}</div>
        <a class="link" href="${href}" style="${FONT};font-size:15px;font-weight:700;line-height:1.6;color:${RED};text-decoration:none;white-space:nowrap">${label}</a>
      </td>`;
  const mail = (what: string) => way(what, `mailto:${SUPPORT_EMAIL}`, SUPPORT_EMAIL);
  // The phone is for bookings only; an account email shows just the support address.
  const help = (p.phone ? way('Bookings and prices', `tel:${SALON_TEL}`, SALON_PHONE) : '')
    + mail(p.phone ? 'Website problem' : 'Email us');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${p.title}</title>
<style>
  @media (max-width:480px) {
    .pad { padding-left:22px !important; padding-right:22px !important; }
    .btn { width:100% !important; }
    .when { font-size:21px !important; }
    .stack { display:block !important; width:auto !important; padding:0 0 12px !important; }
  }
  @media (prefers-color-scheme:dark) {
    .page { background:#000000 !important; }
    .card { background:#121212 !important; border-color:#2A2A2A !important; }
    .panel { background:#1E1E1E !important; }
    .tear { border-color:#444444 !important; }
    .line { border-color:#2A2A2A !important; }
    .ink { color:#FFFFFF !important; }
    .muted { color:#B5B5B5 !important; }
    .link { color:#FF7A7A !important; }
    .warn { background:#2B1010 !important; color:#FFC9C9 !important; }
  }
</style>
</head>
<body class="page" style="margin:0;padding:0;background:#F0F0F0">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${p.preview}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F0F0F0" style="background:#F0F0F0">
<tr><td align="center" style="padding:28px 12px">
  <table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width:560px;background:#FFFFFF;border:1px solid ${LINE};border-radius:16px;overflow:hidden">
    <tr><td align="center" bgcolor="#000000" style="background:#000000;border-radius:15px 15px 0 0">
      <a href="${EMAIL_SITE}" style="display:block;${FONT};font-size:24px;font-weight:700;line-height:1.4;color:#FFFFFF;text-decoration:none"><img src="${EMAIL_SITE}/images/email/header.jpg" width="558" alt="Vero Salon" style="display:block;width:100%;height:auto;border:0;border-radius:15px 15px 0 0"></a>
    </td></tr>
    <tr><td class="pad" style="padding:34px 36px 14px">
      <h1 class="ink" style="margin:0 0 14px;text-align:center;${FONT};font-size:26px;font-weight:700;line-height:1.25;color:${INK}">${p.title}</h1>
      ${p.body}
    </td></tr>
    <tr><td class="pad line" align="center" style="padding:24px 28px 26px;border-top:1px solid ${LINE}">
      <div class="ink" style="margin:0 0 12px;${FONT};font-size:17px;font-weight:700;line-height:1.4;color:${INK}">Need a hand?</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${help}</tr></table>
    </td></tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px"><tr><td align="center" style="padding:20px 16px 8px">
    <p class="muted" style="margin:0;${FONT};font-size:13px;line-height:1.6;color:${MUTED}">Vero Salon, Pasyala and Kaleliya, Sri Lanka<br>This is an automatic email, please don't reply.</p>
  </td></tr></table>
</td></tr>
</table>
</body>
</html>
`;
}

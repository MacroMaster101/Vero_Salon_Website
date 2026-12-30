/** The booking as a picture for the phone's gallery or WhatsApp. Drawn here, so nothing about the visit leaves the device. */
export type TicketText = {
  title: string; day: string; time: string; stylist: string; place: string; address: string;
  services: { name: string; price: string }[];
  payLabel: string; pay: string; referenceLabel: string; reference: string; phone: string;
};

const W = 1080, PAD = 96, IN = 48; // the ticket stands IN from the edge, its text PAD
const RED = '#cc0000', INK = '#141414', SOFT = '#5d5654', WALL = '#fdeeea', FLOOR = '#ead8cb';
const LIGHT: Record<string, string> = { '--floor': FLOOR, '--steel': '#77787f', '--jar': '#f2dcc0', '--wood': '#b98d63', '--cape': '#fffaf3' };

const load = (src: string) => new Promise<HTMLImageElement | null>((done) => {
  const img = new Image();
  img.onload = () => done(img);
  img.onerror = () => done(null); // the ticket is fine without it
  img.src = src;
});

/** The characters on the page, as a picture of their own. */
function character(svg: SVGSVGElement | null) {
  if (!svg) return Promise.resolve(null);
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', '600');
  copy.setAttribute('height', '516');
  const text = new XMLSerializer().serializeToString(copy).replace(/var\((--\w+)\)/g, (_, name: string) => LIGHT[name] ?? INK);
  return load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`);
}

export async function ticketPicture(text: TicketText, svg: SVGSVGElement | null): Promise<Blob | null> {
  const [logo, people] = await Promise.all([load('/logo.png'), character(svg), document.fonts?.ready]);
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  if (!c) return null;
  const family = getComputedStyle(document.body).fontFamily;
  const font = (size: number, weight = 400) => { c.font = `${weight} ${size}px ${family}`; };
  const lines = (value: string, width: number) => {
    const out: string[] = [];
    for (const word of value.split(/\s+/)) {
      const longer = out.length ? `${out.at(-1)} ${word}` : word;
      if (out.length && c.measureText(longer).width <= width) out[out.length - 1] = longer; else out.push(word);
    }
    return out;
  };

  // measure first: the picture is as tall as the visit
  font(38, 500);
  const services = text.services.map((s) => ({ ...s, lines: lines(s.name, W - PAD * 2 - 260) }));
  font(34);
  const address = lines(text.address, W - PAD * 2);
  const band = IN + 330, visit = band + 90, list = visit + 236 + address.length * 46 + 56;
  const cut = list + services.reduce((n, s) => n + s.lines.length * 50 + 22, 0) + 34, end = cut + 280;
  canvas.width = W;
  canvas.height = end + IN;

  const write = (value: string, x: number, y: number, size: number, weight: number, color: string, align: CanvasTextAlign = 'left', width?: number) => {
    font(size, weight);
    while (width && size > 20 && c.measureText(value).width > width) font(--size, weight); // long words in another language
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y);
  };
  const rule = (y: number, dash: number[], color: string, inset: number) => {
    c.setLineDash(dash); c.lineWidth = 3; c.strokeStyle = color;
    c.beginPath(); c.moveTo(inset, y); c.lineTo(W - inset, y); c.stroke();
  };

  c.fillStyle = '#e9dcd6';
  c.fillRect(0, 0, W, canvas.height);
  c.save();
  c.beginPath(); c.roundRect(IN, IN, W - IN * 2, end - IN, 56); c.clip();
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, canvas.height);
  c.fillStyle = WALL; c.fillRect(0, 0, W, band);
  c.fillStyle = FLOOR; c.fillRect(0, band - 30, W, 30);
  if (people) c.drawImage(people, W - IN - 366, band - 272, 310, 267);
  c.restore();

  if (logo) { c.save(); c.beginPath(); c.roundRect(PAD, IN + 48, 84, 84, 20); c.clip(); c.fillStyle = '#ff2b2b'; c.fillRect(PAD, IN + 48, 84, 84); c.drawImage(logo, PAD, IN + 48, 84, 84); c.restore(); }
  write('Vero Salon', PAD + 106, IN + 104, 42, 600, INK);
  write(text.title, PAD, IN + 226, 62, 650, INK, 'left', W - PAD - IN - 390);

  write(text.day, PAD, visit, 56, 650, INK, 'left', W - PAD * 2);
  write(text.time, PAD, visit + 66, 44, 500, RED);
  write(text.stylist, PAD, visit + 146, 38, 500, INK, 'left', W - PAD * 2);
  write(text.place, PAD, visit + 200, 38, 500, INK);
  address.forEach((l, i) => write(l, PAD, visit + 250 + i * 46, 34, 400, SOFT));
  rule(list - 62, [], '#ece7e5', PAD);
  let y = list;
  for (const s of services) {
    write(s.price, W - PAD, y, 38, 500, SOFT, 'right');
    for (const l of s.lines) { write(l, PAD, y, 38, 500, INK); y += 50; }
    y += 22;
  }

  rule(cut, [16, 14], '#cfc6c2', PAD);
  c.fillStyle = '#e9dcd6';
  for (const x of [IN, W - IN]) { c.beginPath(); c.arc(x, cut, 26, 0, Math.PI * 2); c.fill(); }
  write(text.payLabel, PAD, cut + 78, 34, 400, SOFT);
  write(text.pay, PAD, cut + 138, 56, 650, INK);
  write(text.referenceLabel, W - PAD, cut + 78, 34, 400, SOFT, 'right');
  write(text.reference, W - PAD, cut + 138, 50, 650, INK, 'right');
  write(text.phone, PAD, cut + 216, 36, 500, SOFT);
  return new Promise((done) => canvas.toBlob(done, 'image/png'));
}

/** Phones: their own share sheet (save to photos, WhatsApp). Computers: a download. */
export async function savePicture(blob: Blob, name: string) {
  const file = new File([blob], name, { type: blob.type });
  if (window.matchMedia?.('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; }
    catch (e) { if ((e as Error).name === 'AbortError') return; } // they closed it; anything else: download
  }
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

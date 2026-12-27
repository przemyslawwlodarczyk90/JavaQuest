// Wzorce grafik do wyjasnien i teorii we wszystkich torach. Kolory i czcionki jak w torze Sieci (lib.cjs).
// Kazda funkcja zwraca gotowy SVG. Szerokosc 900, tekst nie mniejszy niz 13, sens nie zalezy od samego koloru.
const { C, svg, text, box, line } = require('../content-migration/netsec/lessons/lib.cjs');
const W = 900;
const TONES = { net: [C.net, C.netFill], host: [C.host, C.hostFill], ok: [C.ok, C.okFill], no: [C.no, C.noFill], vio: [C.vio, C.vioFill], brak: [C.line, C.card] };
const tone = (t) => TONES[t || 'brak'] || (() => { throw Error('Nieznany kolor: ' + t); })();
const head = (s) => text(30, 36, s, { size: 19, bold: true });
const foot = (h, s) => text(30, h - 18, s, { size: 15, bold: true });
// Napis, ktory nie miesci sie w polu, jest bledem autora, a nie czyms do przyciecia.
const fit = (s, width, size, mono) => {
  if (String(s).length * size * (mono ? 0.6 : 0.56) > width) throw Error(`Za długi napis (${width} px): ${s}`);
  return s;
};

// Zakres wartosci i punkty na nim: podsieci, indeksy tablicy, przedzialy.
// parts: [{ label, sub, tone }], marks: [{ part, at: 0..1, label, tone }]
function skala({ title, alt, parts, marks = [], note }) {
  const H = 270, w = (W - 60) / parts.length;
  let b = head(title);
  parts.forEach((p, i) => {
    const [col, fill] = tone(p.tone), x = 30 + i * w;
    b += box(x, 112, w - 4, 70, fill, col, 6)
      + text(x + w / 2, 142, fit(p.label, w - 16, 15, true), { anchor: 'middle', size: 15, bold: true, mono: true })
      + text(x + w / 2, 166, fit(p.sub || '', w - 16, 13), { anchor: 'middle', size: 13, fill: C.muted });
  });
  for (const m of marks) {
    const x = 30 + (m.part + m.at) * w, [col] = tone(m.tone);
    const anchor = x < 150 ? 'start' : x > W - 150 ? 'end' : 'middle';
    b += text(x, 80, m.label, { anchor, size: 14, bold: true, fill: col }) + line(x, 88, x, 110, { color: col, arrow: true });
  }
  return svg(W, H, alt, b + foot(H, note));
}

// Kroki w czasie dla kilku uczestnikow: watki, klient i serwer, transakcje.
// steps: [{ who: indeks, text, tone }]; kazdy krok to osobna kolumna.
function osCzasu({ title, alt, actors, steps, note }) {
  const H = 110 + actors.length * 74 + 40, x0 = 150, w = (W - x0 - 30) / steps.length;
  let b = head(title);
  actors.forEach((a, r) => {
    const y = 70 + r * 74;
    b += text(30, y + 32, a, { size: 15, bold: true }) + line(x0, y + 27, W - 30, y + 27, { color: C.line });
  });
  steps.forEach((s, i) => {
    const [col, fill] = tone(s.tone), y = 70 + s.who * 74, x = x0 + i * w;
    b += box(x + 3, y, w - 6, 54, fill, col, 8)
      + text(x + 12, y + 20, String(i + 1), { size: 13, bold: true, fill: col })
      + text(x + w / 2, y + 38, fit(s.text, w - 12, 13, true), { anchor: 'middle', size: 13, mono: true, bold: true });
  });
  return svg(W, H, alt, b + foot(H, note));
}

// Zmienne po lewej, obiekty na stercie po prawej, strzalki referencji.
// vars: [{ name, to: indeks obiektu (brak = null), row }], objects: [{ name, lines: [..], tone, to: indeks }]
function pamiec({ title, alt, vars, objects, note }) {
  const cols = Math.max(...objects.map((o) => o.col || 0)) + 1;
  const place = objects.map((o) => ({ x: 270 + (o.col || 0) * (600 / cols), y: 76 + (o.row || 0) * 100, w: 600 / cols - 70, h: 78 }));
  const H = Math.max(...place.map((p) => p.y + p.h), ...vars.map((v) => 154 + (v.row || 0) * 100)) + 62;
  let b = head(title) + text(30, 66, 'zmienne', { size: 13, fill: C.muted }) + text(270, 66, 'obiekty na stercie', { size: 13, fill: C.muted });
  const target = (i, fromY) => { const p = place[i], mid = p.y + p.h / 2; return [p.x - 3, mid + Math.max(-20, Math.min(20, (fromY - mid) / 4))]; };
  vars.forEach((v) => {
    const y = 96 + (v.row ?? objects[v.to]?.row ?? 0) * 100;
    b += box(30, y, 130, 38, C.card, C.ink, 6) + text(95, y + 25, fit(v.name, 122, 15, true), { anchor: 'middle', size: 15, bold: true, mono: true });
    b += v.to === undefined ? text(172, y + 25, 'null', { size: 15, bold: true, mono: true, fill: C.muted }) : line(162, y + 19, ...target(v.to, y + 19), { arrow: true });
  });
  objects.forEach((o, i) => {
    const p = place[i], [col, fill] = tone(o.tone);
    b += box(p.x, p.y, p.w, p.h, fill, col, 8) + text(p.x + 12, p.y + 24, fit(o.name, p.w - 20, 14, true), { size: 14, bold: true, mono: true, fill: col });
    o.lines.forEach((l, k) => { b += text(p.x + 12, p.y + 46 + k * 20, fit(l, p.w - 20, 14, true), { size: 14, mono: true }); });
    if (o.to !== undefined) { const y = p.y + p.h / 2; b += line(p.x + p.w + 2, y, ...target(o.to, y), { arrow: true }); }
  });
  return svg(W, H, alt, b + foot(H, note));
}

// Zapis rozlozony na czesci: prawa pliku, polecenie, maska, wyrazenie regularne.
// parts: [{ code, name, desc, tone }]
function rozbior({ title, alt, parts, note }) {
  const H = 250, w = (W - 60) / parts.length;
  let b = head(title);
  parts.forEach((p, i) => {
    const [col, fill] = tone(p.tone), x = 30 + i * w, m = x + w / 2 - 4;
    b += box(x, 62, w - 8, 56, fill, col, 8) + text(m, 98, fit(p.code, w - 16, 24, true), { anchor: 'middle', size: 24, bold: true, mono: true })
      + line(m, 120, m, 138, { color: col })
      + text(m, 160, fit(p.name, w - 12, 15), { anchor: 'middle', size: 15, bold: true, fill: p.tone && p.tone !== 'brak' ? col : C.ink })
      + text(m, 182, fit(p.desc, w - 12, 14), { anchor: 'middle', size: 14 });
  });
  return svg(W, H, alt, b + foot(H, note));
}

// Kolejne etapy w jednym kierunku; back to podpis strzalki powrotnej od ostatniego do pierwszego.
// steps: [{ code, lines: [..], tone }]
function przeplyw({ title, alt, steps, back, note }) {
  const rows = Math.max(...steps.map((s) => s.lines.length)), h = 52 + rows * 20, w = (W - 60 + 22) / steps.length;
  const H = 62 + h + (back ? 44 : 0) + 50;
  let b = head(title);
  steps.forEach((s, i) => {
    const [col, fill] = tone(s.tone), x = 30 + i * w, bw = w - 22;
    b += box(x, 62, bw, h, fill, col, 8) + text(x + bw / 2, 88, fit(s.code, bw - 6, 14, true), { anchor: 'middle', size: 14, bold: true, mono: true, fill: s.tone && s.tone !== 'brak' ? col : C.ink });
    s.lines.forEach((l, k) => { b += text(x + bw / 2, 114 + k * 20, fit(l, bw - 6, 13), { anchor: 'middle', size: 13 }); });
    if (i) b += line(x - 21, 62 + h / 2, x - 2, 62 + h / 2, { arrow: true });
  });
  if (back) {
    const y = 62 + h + 26, x1 = 30 + (w - 22) / 2, x2 = W - x1;
    b += line(x2, 62 + h + 2, x2, y) + line(x2, y, x1, y) + line(x1, y, x1, 62 + h + 3, { arrow: true })
      + box(W / 2 - back.length * 4 - 10, y - 13, back.length * 8 + 20, 26, C.bg, C.bg, 4) + text(W / 2, y + 5, back, { anchor: 'middle', size: 14 });
  }
  return svg(W, H, alt, b + foot(H, note));
}

// Warstwy jedna na drugiej, od gory. rows: [{ name, desc, tag, tone }]; tag to krotki napis po prawej.
function warstwy({ title, alt, rows, note }) {
  const H = 62 + rows.length * 50 + 44;
  let b = head(title);
  rows.forEach((r, i) => {
    const [col, fill] = tone(r.tone), y = 62 + i * 50;
    b += box(30, y, 840, 44, fill, col, 6) + text(46, y + 28, fit(r.name, 200, 15), { size: 15, bold: true, fill: r.tone && r.tone !== 'brak' ? col : C.ink })
      + text(250, y + 28, fit(r.desc, 460, 14), { size: 14 }) + text(854, y + 28, fit(r.tag || '', 135, 14, true), { anchor: 'end', size: 14, bold: true, mono: true });
  });
  return svg(W, H, alt, b + foot(H, note));
}

// Udzialy w procentach; najwieksze sa wyroznione kolorem. rows: [[nazwa, procent]]; suma musi dac 100.
function udzialy({ title, alt, rows, note }) {
  if (rows.reduce((a, r) => a + r[1], 0) !== 100) throw Error('Suma rozna od 100: ' + title);
  const max = Math.max(...rows.map((r) => r[1])), H = 62 + rows.length * 42 + 44;
  let b = head(title);
  rows.forEach(([name, v], i) => {
    const [col, fill] = tone(v === max ? 'host' : 'net'), y = 62 + i * 42, w = v / max * 440;
    b += text(30, y + 22, fit(name, 330, 14), { size: 14, bold: v === max }) + box(370, y, w, 32, fill, col, 4) + text(370 + w + 10, y + 22, v + '%', { size: 15, bold: true });
  });
  return svg(W, H, alt, b + foot(H, note));
}

// Tabele bazy obok siebie. tables: [{ name, cols, rows, tone?, mark?: { nrWiersza: ton }, cell?: { 'wiersz,kolumna': ton } }]; arrow: napis nad strzalka miedzy tabelami.
function tabele({ title, alt, tables, arrow, note }) {
  const GAP = tables.length > 1 ? Math.max(60, arrow ? arrow.length * 7.4 + 16 : 0) : 0, R = 34, TOP = 88;
  const wag = tables.map((t) => t.cols.map((c, k) => Math.max(String(c).length, ...t.rows.map((r) => String(r[k]).length)) + 2.5));
  const suma = wag.flat().reduce((a, b) => a + b, 0), jed = Math.min(16, (840 - GAP * (tables.length - 1)) / suma);
  if (jed < 7.6) throw Error('Za szerokie tabele: ' + title);
  const H = TOP + (Math.max(...tables.map((t) => t.rows.length)) + 1) * R + 54;
  let b = head(title), x = 30;
  tables.forEach((t, n) => {
    const szer = wag[n].map((w) => w * jed), W1 = szer.reduce((a, c) => a + c, 0), [col, fill] = tone(t.tone || 'net');
    b += text(x, TOP - 10, t.name, { size: 14, bold: true, fill: col }) + box(x, TOP, W1, R, fill, col, 4);
    [t.cols, ...t.rows].forEach((r, i) => {
      const y = TOP + i * R, m = t.mark && t.mark[i - 1];
      if (i) { const [mc, mf] = tone(m); b += box(x, y, W1, R, m ? mf : C.white || '#ffffff', m ? mc : C.line || '#d9d2c5', 2); }
      let cx = x;
      r.forEach((v, k) => {
        const z = i && t.cell && t.cell[`${i - 1},${k}`];
        if (z) { const [zc, zf] = tone(z); b += box(cx + 3, y + 3, szer[k] - 6, R - 6, zf, zc, 3); }
        b += text(cx + 10, y + 22, String(v), { size: 13.5, bold: !i, mono: !!i, fill: C.ink });
        cx += szer[k];
      });
    });
    x += W1;
    if (n < tables.length - 1) {
      const y = TOP + R * 1.5; // wysokosc pierwszego wiersza
      if (arrow !== false) b += line(x + 8, y, x + GAP - 6, y, { arrow: true }); // arrow: false = tabele do porownania, a nie przed i po
      if (arrow) b += text(x + GAP / 2 - 2, y - 12, arrow, { size: 12, bold: true, anchor: 'middle' });
      x += GAP;
    }
  });
  return svg(W, H, alt, b + foot(H, note));
}

module.exports = { skala, osCzasu, pamiec, rozbior, przeplyw, warstwy, udzialy, tabele };

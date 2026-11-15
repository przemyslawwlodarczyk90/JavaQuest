// Model do lekcji _ns_04/03 (numery sekwencyjne, ACK, SACK): odbiorca skladajacy strumien bajtow.
// Segment = [start, end) w numerach wzglednych. ACK = pierwszy brakujacy bajt. SACK (RFC 2018): bloki
// danych odebranych poza kolejnoscia, pierwszy blok zawiera NAJNOWIEJ odebrany segment, maks. 3 bloki (z TS).
function receiver(initialAck = 1) {
  let ack = initialAck;
  let ooo = [];            // rozlaczne bloki [s, e) powyzej ack
  let recent = [];         // kolejnosc blokow wg ostatniej aktualizacji
  const merge = () => {
    ooo.sort((a, b) => a[0] - b[0]);
    const out = [];
    for (const b of ooo) { const last = out[out.length - 1]; if (last && b[0] <= last[1]) last[1] = Math.max(last[1], b[1]); else out.push([...b]); }
    ooo = out;
  };
  return {
    receive([s, e]) {
      let dup = false;
      if (e <= ack) dup = true;                                  // juz potwierdzone: duplikat
      else if (s <= ack) { ack = e; }                            // wypelnia poczatek
      else { ooo.push([s, e]); }
      merge();
      while (ooo.length && ooo[0][0] <= ack) { ack = Math.max(ack, ooo[0][1]); ooo.shift(); }
      const touched = ooo.find((b) => b[0] <= s && e <= b[1]);
      recent = recent.filter((b) => ooo.some((o) => o[0] === b[0] && o[1] === b[1]) && !(touched && b[0] === touched[0]));
      recent = recent.map((b) => ooo.find((o) => o[0] <= b[0] && b[1] <= o[1])).filter(Boolean);
      if (touched) recent.unshift(touched);
      recent = recent.filter((b, i, arr) => arr.findIndex((x) => x[0] === b[0]) === i);
      return { ack, sack: recent.slice(0, 3).map((b) => [...b]), dup };
    },
  };
}
const fmt = (r) => `ack ${r.ack}${r.sack.length ? `, sack ${r.sack.map(([a, b]) => `{${a}:${b}}`).join('')}` : ''}${r.dup ? ' (duplikat)' : ''}`;
const segs = (start, mss, n) => Array.from({ length: n }, (_, i) => [start + i * mss, start + (i + 1) * mss]);

module.exports = { receiver, fmt, segs };

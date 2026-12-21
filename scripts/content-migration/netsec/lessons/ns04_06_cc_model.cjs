// Model do lekcji _ns_04/06 (kontrola przeciazenia): slow start, AIMD, szacowany czas transferu.
const MSS = 1448;
// segmenty wyslane po k RTT slow startu od initcwnd (bez strat, bez limitu)
const ssSegmentsAfter = (k, init = 10) => init * (2 ** k - 1);
const cwndAfter = (k, init = 10) => init * 2 ** k;
// ile RTT slow startu do osiagniecia okna W segmentow
const rttsToReach = (wSeg, init = 10) => Math.max(0, Math.ceil(Math.log2(wSeg / init)));
// redukcja po stracie: Reno ×0,5, CUBIC ×0,7
const afterLoss = (cwnd, algo) => Math.floor(cwnd * (algo === 'reno' ? 5 : 7) / 10);
// szacunek czasu pobrania bytes przy RTT [ms] i lacz [Mb/s]: slow start do BDP, potem pelna przepustowosc
function transferMs(bytes, rttMs, mbps, { init = 10, handshake = true } = {}) {
  const bdpSeg = Math.max(1, Math.floor((mbps * 1e6 / 8) * (rttMs / 1000) / MSS));
  let seg = Math.ceil(bytes / MSS), t = handshake ? rttMs : 0, cwnd = init;
  t += rttMs / 2;                                // zadanie dociera do serwera
  while (seg > 0 && cwnd < bdpSeg) { seg -= cwnd; cwnd *= 2; if (seg > 0) t += rttMs; }
  if (seg > 0) t += (seg * MSS * 8) / (mbps * 1e6) * 1000;
  return Math.round(t + rttMs / 2);
}
module.exports = { MSS, ssSegmentsAfter, cwndAfter, rttsToReach, afterLoss, transferMs };

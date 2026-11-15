// Model do lekcji _ns_04/04 (retransmisje, RTO): estymacja RTO wg RFC 6298 oraz wariant Linuksa, backoff, prawdopodobienstwa.
// alpha = 1/8, beta = 1/4, K = 4.
//  RFC 6298: RTO = max(1 s, SRTT + 4·RTTVAR)
//  Linux:    RTO ≈ SRTT + max(4·RTTVAR, 200 ms)   (zmierzone ss -ti: RTT 20,8 → 224; 100,7 → 304; 200,8 → 404)
function rtoTrace(samples, mode = 'linux', rtoMin = 200, maxRto = 120000) {
  let srtt = null, rttvar = null; const out = [];
  for (const r of samples) {
    if (srtt === null) { srtt = r; rttvar = r / 2; }
    else { rttvar = 0.75 * rttvar + 0.25 * Math.abs(srtt - r); srtt = 0.875 * srtt + 0.125 * r; }
    const rto = mode === 'rfc' ? Math.max(1000, srtt + 4 * rttvar) : srtt + Math.max(4 * rttvar, rtoMin);
    out.push({ r, srtt: round(srtt), rttvar: round(rttvar), rto: round(Math.min(maxRto, rto)) });
  }
  return out;
}
const round = (x) => Math.round(x * 100) / 100;
const backoff = (rto, n, maxRto = 120000) => Array.from({ length: n }, (_, i) => Math.min(maxRto, rto * 2 ** i));
const pAnyLoss = (p, k) => 1 - (1 - p) ** k;
module.exports = { rtoTrace, backoff, pAnyLoss };

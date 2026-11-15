// Model do lekcji _ns_04/05 (kontrola przeplywu, okna): BDP, maks. przepustowosc przy danym oknie, skalowanie okna.
const bdpBytes = (mbps, rttMs) => (mbps * 1e6 / 8) * (rttMs / 1000);          // bajty „w locie” potrzebne do pelnego wykorzystania lacza
const maxMbps = (windowBytes, rttMs) => (windowBytes * 8) / (rttMs / 1000) / 1e6; // gorny limit: okno / RTT
const minWscale = (windowBytes) => { let s = 0; while (65535 * 2 ** s < windowBytes && s < 14) s++; return s; };
const scaled = (field, wscale) => field * 2 ** wscale;
const fmtB = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(2)} MiB` : b >= 1024 ? `${(b / 1024).toFixed(1)} KiB` : `${Math.round(b)} B`).replace('.', ',');
module.exports = { bdpBytes, maxMbps, minWscale, scaled, fmtB };

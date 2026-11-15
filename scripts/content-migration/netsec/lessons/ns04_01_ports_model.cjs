// Model do lekcji _ns_04/01 (porty, sockety, porty efemeryczne).
const RANGES = {
  linux: { name: 'Linux (ip_local_port_range)', lo: 32768, hi: 60999 },
  windows: { name: 'Windows (netsh int ipv4 dynamicport)', lo: 49152, hi: 65535 },
  iana: { name: 'IANA / macOS', lo: 49152, hi: 65535 },
};
const size = (lo, hi) => hi - lo + 1;
const TIME_WAIT_LINUX = 60; // s, stała TCP_TIMEWAIT_LEN (nie tcp_fin_timeout!)

// maks. liczba jednoczesnych polaczen z jednego IP zrodlowego do jednego (IP, port) docelowego
const maxConcurrent = (lo, hi, dstIps = 1, srcIps = 1) => size(lo, hi) * dstIps * srcIps;
// maks. tempo NOWYCH polaczen do jednego celu, gdy klient zamyka pierwszy (porty czekaja w TIME_WAIT)
const maxRate = (lo, hi, tw = TIME_WAIT_LINUX, dstIps = 1) => Math.floor((size(lo, hi) * dstIps) / tw);

const portClass = (p) => (p <= 1023 ? 'systemowy (well-known)' : p <= 49151 ? 'zarejestrowany' : 'dynamiczny/prywatny');

module.exports = { RANGES, size, maxConcurrent, maxRate, portClass, TIME_WAIT_LINUX };

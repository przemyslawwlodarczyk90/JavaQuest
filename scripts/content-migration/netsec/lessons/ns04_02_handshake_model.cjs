// Model do lekcji _ns_04/02 (handshake i maszyna stanow TCP).
// Harmonogram retransmisji SYN: klasyczny (RTO 1 s, podwajany) i z liniowymi timeoutami (Linux 6.x: tcp_syn_linear_timeouts=4).
function synSchedule(retries, linear = 0, initRto = 1) {
  const sends = [0]; let t = 0, rto = initRto;
  for (let i = 1; i <= retries; i++) {
    t += rto; sends.push(t);
    if (i > linear) rto *= 2;
  }
  return { sends, giveUp: t + rto };   // po ostatniej retransmisji czekamy jeszcze jeden RTO
}
// Windows: TcpMaxConnectRetransmissions = 2, poczatkowe RTO 3 s → 0, 3, 9 s, porazka ok. 21 s
const windowsConnect = () => synSchedule(2, 0, 3);

// Wymiana numerow w handshake
const handshake = (isnC, isnS) => ({
  syn: { seq: isnC },
  synAck: { seq: isnS, ack: (isnC + 1) % 2 ** 32 },
  ack: { seq: (isnC + 1) % 2 ** 32, ack: (isnS + 1) % 2 ** 32 },
});

// Ile RTT do pierwszego bajtu odpowiedzi HTTP: TCP + TLS + żądanie
const rttToFirstByte = ({ tls }) => 1 + (tls === '1.2' ? 2 : tls === '1.3' ? 1 : 0) + 1;

module.exports = { synSchedule, windowsConnect, handshake, rttToFirstByte };

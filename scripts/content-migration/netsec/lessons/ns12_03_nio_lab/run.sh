#!/bin/sh
# Uruchamiane w eclipse-temurin:25-jdk-alpine (ulimit nofile 65536). Wypisuje linie KEY=wartość.
cd /lab
javac -d /tmp/c NioLab.java 2>/dev/null
J="java -cp /tmp/c"
echo "BUFFERS<<"; $J NioLab buffers; echo ">>"
stats() { awk '/^Threads|^VmRSS/{printf "%s %s ", $1, $2}' /proc/$1/status; }
for mode in nio-server thread-server; do
  $J -Xss512k NioLab $mode 9000 > /tmp/srv.out 2>&1 &
  PID=$!
  while ! grep -q READY /tmp/srv.out; do sleep 0.2; done
  echo "$mode idle: $(stats $PID)"
  $J NioLab client 9000 10000 > /tmp/cli.out 2>&1 &
  CPID=$!
  while ! grep -q connections= /tmp/cli.out; do sleep 0.2; done
  echo "$mode client: $(cat /tmp/cli.out)"
  echo "$mode loaded: $(stats $PID)"
  wait $CPID
  kill $PID; wait $PID 2>/dev/null
  sleep 1
done

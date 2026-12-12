# Lab 24/12 — wariant po: jlink + distroless nonroot (jak w 24/08)
FROM eclipse-temurin:25-jdk AS jre
RUN jlink --add-modules java.base,java.logging,java.desktop,java.management,java.naming,java.instrument,java.sql,java.xml,java.net.http,java.security.jgss,jdk.unsupported \
          --strip-debug --no-man-pages --no-header-files --compress=zip-9 --output /jre

# baza Debian 13: w dniu labu cc-debian12 miała HIGH z dostępną poprawką (libc6, libssl3) — bramka K6 ją odrzuciła
FROM gcr.io/distroless/cc-debian13:nonroot
COPY --from=jre /jre /jre
COPY zamowienia.jar /app/app.jar
EXPOSE 8080
ENTRYPOINT ["/jre/bin/java", "-XX:MaxRAMPercentage=75", "-jar", "/app/app.jar"]

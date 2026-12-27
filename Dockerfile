# Obraz platformy JavaQuest. JAR powstaje wczesniej, na maszynie deweloperskiej:
#   (cd frontend && npm ci && npm run build)
#   ./mvnw clean package
#   docker build --platform linux/amd64 -t javaquest:1.0.0 .
FROM eclipse-temurin:21-jre-alpine AS rozpakowany
WORKDIR /build
COPY target/JavaQuest-0.0.1-SNAPSHOT.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination warstwy

FROM eclipse-temurin:21-jre-alpine
RUN addgroup -g 10001 -S javaquest \
    && adduser -u 10001 -S -G javaquest -H javaquest \
    && mkdir -p /app/attachments \
    && chown 10001:10001 /app/attachments
WORKDIR /app
COPY --from=rozpakowany /build/warstwy/dependencies/ ./
COPY --from=rozpakowany /build/warstwy/spring-boot-loader/ ./
COPY --from=rozpakowany /build/warstwy/snapshot-dependencies/ ./
COPY --from=rozpakowany /build/warstwy/application/ ./

# Pamiec dobrana do limitu kontenera 768 MB. Dokumentacja API na serwerze jest wylaczona.
ENV JAVA_TOOL_OPTIONS="-Xmx288m -Xss512k -XX:+UseSerialGC -XX:MaxMetaspaceSize=192m -XX:ReservedCodeCacheSize=64m -XX:+ExitOnOutOfMemoryError" \
    SPRINGDOC_API_DOCS_ENABLED=false \
    SPRINGDOC_SWAGGER_UI_ENABLED=false

USER 10001:10001
EXPOSE 8082

# Pierwszy start wczytuje cala tresc kursow, zanim otworzy port, stad dlugi start-period.
HEALTHCHECK --interval=30s --timeout=5s --retries=3 --start-period=30m \
    CMD wget -q -O /dev/null http://127.0.0.1:8082/actuator/health || exit 1

ENTRYPOINT ["java", "-jar", "app.jar"]

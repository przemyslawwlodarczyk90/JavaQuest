FROM maven:3.9-eclipse-temurin-25 AS b
WORKDIR /b
COPY pom.xml .
RUN mvn -q -B dependency:go-offline || true
COPY src src
RUN mvn -q -B package

FROM eclipse-temurin:25-jdk AS zwykly
COPY --from=b /b/target/app.jar /app.jar
EXPOSE 8080 5005
CMD ["java","-agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005","-jar","/app.jar","--spring.profiles.active=dev"]

FROM gcr.io/distroless/java25-debian13:nonroot AS twardy
COPY --from=b /b/target/app.jar /app.jar
EXPOSE 8080 9090
ENTRYPOINT ["java","-XX:MaxRAMPercentage=70","-XX:+ExitOnOutOfMemoryError","-jar","/app.jar","--spring.profiles.active=twardy"]

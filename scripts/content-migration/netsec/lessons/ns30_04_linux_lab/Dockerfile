FROM eclipse-temurin:25-jre-noble
RUN apt-get update -qq && apt-get install -y -qq netcat-openbsd >/dev/null && rm -rf /var/lib/apt/lists/*
COPY Sklep.class pdf.sh incydent.sh /opt/app/
WORKDIR /opt/app
CMD ["java", "-Xmx64m", "Sklep"]

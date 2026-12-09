# Cel skanowania: aktualny Debian 12 z OpenSSH i nginx z repozytorium (łatki przeniesione przez Debiana).
FROM debian:12
RUN apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends openssh-server nginx-light \
    && mkdir -p /run/sshd && rm -rf /var/lib/apt/lists/*
EXPOSE 22 80
CMD ["sh", "-c", "/usr/sbin/sshd && exec nginx -g 'daemon off;'"]

# The disposable Linux computer each student gets.
FROM debian:bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends bsdextrautils file procps tree \
  && rm -rf /var/lib/apt/lists/*

COPY lab-exec.sh /usr/local/bin/lab-exec
COPY unlock.sh /usr/local/bin/unlock
COPY lab-help.txt /usr/local/share/lab-help.txt

# Git on Windows may check these out with CRLF, which bash cannot run.
RUN sed -i 's/\r$//' /usr/local/bin/lab-exec /usr/local/bin/unlock /usr/local/share/lab-help.txt \
  && chmod 755 /usr/local/bin/lab-exec /usr/local/bin/unlock \
  && useradd --uid 1000 --create-home --shell /bin/bash student

USER 1000:1000
WORKDIR /home/student
CMD ["sleep", "2700"]

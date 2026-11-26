# Serves the terminal and desktop viewer pages and relays their websockets to a student's task.
FROM debian:bookworm-slim AS novnc
RUN apt-get update && cd /tmp && apt-get download novnc && dpkg-deb -x novnc_*.deb /out

FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json .
RUN npm install --no-audit --no-fund
COPY . .
RUN node build-terminal.mjs && npm prune --omit=dev
COPY --from=novnc /out/usr/share/novnc/core /app/static/desktop/novnc/core
COPY --from=novnc /out/usr/share/novnc/vendor /app/static/desktop/novnc/vendor
USER node
EXPOSE 8080
CMD ["node", "server.mjs"]

# The live app students run and redesign in the System Design Lab.
FROM node:24-slim

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY server.mjs ./
COPY lib ./lib
COPY scenarios ./scenarios

USER node
CMD ["node", "--max-old-space-size=96", "server.mjs"]

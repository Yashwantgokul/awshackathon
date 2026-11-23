# The small service students deploy in the System Design Lab.
FROM node:24-slim

WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY server.mjs ./

USER node
CMD ["node", "--max-old-space-size=64", "server.mjs"]

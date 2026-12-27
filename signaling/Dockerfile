FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY telemed_signaling_server.js ./
USER node

EXPOSE 8081
CMD ["node", "telemed_signaling_server.js"]

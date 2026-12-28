FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
# The app creates logs/ and public/uploads/ when it starts
RUN chown node:node /app
USER node
CMD ["node", "src/index.js"]
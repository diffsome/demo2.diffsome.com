FROM node:20-alpine

WORKDIR /app

# Copy SDK first
COPY ../ai_cms/packages/sdk /sdk

# Copy package files and update SDK path for Docker
COPY package*.json ./
RUN sed -i 's|file:../ai_cms/packages/sdk|file:/sdk|g' package.json && npm ci

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]

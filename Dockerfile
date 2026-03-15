FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3333

CMD ["sh", "-c", "npm run prisma:generate && npm run prisma:migrate && npm run prisma:seed && npm run start"]

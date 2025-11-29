FROM node:22-alpine

ARG API_PORT

RUN npm install -g pnpm@10.21.0

WORKDIR /app

COPY prisma ./prisma/
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then npm i -g pnpm@10.21.0 && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi

RUN pnpm install --frozen-lockfile

COPY . .

ENV API_PORT=$API_PORT

EXPOSE $API_PORT

CMD ["pnpm",  "start:migrate:prod"]
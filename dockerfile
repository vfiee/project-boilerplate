FROM node:lts-alpine

LABEL maintainer="vyronfiee@gmail.com"

ARG NODE_ENV

ENV NODE_ENV=${NODE_ENV}

WORKDIR /app
EXPOSE 3000

COPY package.json pnpm-lock.yaml ./
RUN touch .env

RUN corepack enable && pnpm install --frozen-lockfile

COPY . .

CMD [ "pnpm", "debug" ]

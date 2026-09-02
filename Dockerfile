# Official Playwright image — browsers + OS deps pre-installed,
# guarantees the same environment locally, in CI, and in this container.
# Tag should track the @playwright/test version pinned in package.json.
FROM mcr.microsoft.com/playwright:v1.61.0-jammy

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

CMD ["npx", "playwright", "test"]

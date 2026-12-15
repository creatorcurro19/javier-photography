import { defineConfig } from "@playwright/test";

const PORT = process.env.PORT ? Number(process.env.PORT) : 3105;

/** Secreto ficticio solo para firmar eventos de prueba del webhook de Stripe en local. */
export const E2E_WEBHOOK_SECRET = "whsec_e2e_local_only";

/** PIN aislado solo para pruebas E2E locales (sin depender de .env.local ni producción). */
export const E2E_ADMIN_PIN = "88722";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      STRIPE_WEBHOOK_SECRET: E2E_WEBHOOK_SECRET,
      ADMIN_USER: "Javier",
      ADMIN_PIN: E2E_ADMIN_PIN,
      KV_REST_API_URL: "",
      KV_REST_API_TOKEN: "",
      KV_REST_API_READ_ONLY_TOKEN: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      TELEGRAM_BOT_TOKEN: "",
      TELEGRAM_CHAT_ID: "",
      ADMIN_NTFY_TOPIC: "",
      ADMIN_NTFY_TOKEN: "",
      RESEND_API_KEY: "",
      GITHUB_TOKEN: "",
      STRIPE_SECRET_KEY: "",
    },
  },
});

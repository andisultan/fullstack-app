import dotenv from "dotenv";

dotenv.config({
  path: ".env.test",
  override: true,
});

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL is missing from .env.test");
}

const databaseName = new URL(databaseUrl).pathname.replace(/^\/+/, "").split("?")[0];
if (databaseName !== "fullstack_app_test") {
  throw new Error(`Integration tests must use express_api_test, received: ${databaseName}`);
}

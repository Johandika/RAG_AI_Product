import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { AppModule } from "./app.module.js";
import { env } from "./config/env.js";

await mkdir(path.resolve(env.STORAGE_ROOT), { recursive: true });

const app = await NestFactory.create(AppModule, {
  cors: {
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
  },
});

await app.listen(env.PORT, "0.0.0.0");

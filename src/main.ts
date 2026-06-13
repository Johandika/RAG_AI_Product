import "dotenv/config";
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { toNodeHandler } from "better-auth/node";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { AppModule } from "./app.module.js";
import { env } from "./config/env.js";
import { auth } from "./modules/auth/better-auth.js";

await mkdir(path.resolve(env.STORAGE_ROOT), { recursive: true });

const app = await NestFactory.create(AppModule, {
  bodyParser: false,
  cors: {
    origin: env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
    credentials: true,
  },
});

const expressApp = app.getHttpAdapter().getInstance();
expressApp.use("/api/auth", (request: Request, response: Response, next: NextFunction) => {
  response.header("Access-Control-Allow-Origin", env.APP_ORIGIN);
  response.header("Access-Control-Allow-Credentials", "true");
  response.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  response.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");

  if (request.method === "OPTIONS") {
    response.sendStatus(204);
    return;
  }

  next();
});
expressApp.all("/api/auth/*splat", toNodeHandler(auth));
expressApp.use(express.json({ limit: "10mb" }));
expressApp.use(express.urlencoded({ extended: true, limit: "10mb" }));

await app.listen(env.PORT, "0.0.0.0");

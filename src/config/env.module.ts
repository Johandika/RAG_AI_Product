import { Global, Module } from "@nestjs/common";

import { env } from "./env.js";

@Global()
@Module({
  providers: [
    {
      provide: "APP_ENV",
      useValue: env,
    },
  ],
  exports: ["APP_ENV"],
})
export class EnvModule {}

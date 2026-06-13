import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { fromNodeHeaders } from "better-auth/node";
import type { Request } from "express";

import { auth } from "./better-auth.js";

export type BetterAuthRequest = Request & {
  auth?: Awaited<ReturnType<typeof auth.api.getSession>>;
};

@Injectable()
export class BetterAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<BetterAuthRequest>();

    if (!request.path.startsWith("/api/") || request.path.startsWith("/api/auth/")) {
      return true;
    }

    const session = await auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    });

    if (!session) {
      throw new UnauthorizedException("Login required");
    }

    request.auth = session;
    return true;
  }
}

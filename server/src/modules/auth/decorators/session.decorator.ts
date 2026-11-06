import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { UserEntity } from "@/modules/users/user.entity.js";

export const Session = createParamDecorator((data: string, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<Request & { sessionId: string; user: UserEntity }>();

  return { user: request.user, sessionId: request.sessionId };
});

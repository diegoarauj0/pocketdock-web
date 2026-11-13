import { BaseException, BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { HttpStatus } from "@nestjs/common";
import { env } from "@/config/env.js";

export enum InvalidTokenReason {
  REQUIRED = "REQUIRED",
  INVALID = "INVALID",
  EXPIRED = "EXPIRED",
}

export class InvalidTokenException extends BaseException<{ reason: InvalidTokenReason; name: string }> {
  constructor(name: string, reason: InvalidTokenReason) {
    super({
      code: BaseExceptionCode.INVALID_TOKEN,
      statusCode: HttpStatus.UNAUTHORIZED,
      message: "Invalid token.",
      details: {
        name: name,
        reason: env.NODE_ENV === "production" ? InvalidTokenReason.INVALID : reason,
      },
    });
  }
}

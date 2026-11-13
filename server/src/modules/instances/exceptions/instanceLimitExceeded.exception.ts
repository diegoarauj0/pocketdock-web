import { BaseException, BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { HttpStatus } from "@nestjs/common";

export class InstanceLimitExceededException extends BaseException<{ reason: "LIMIT_EXCEEDED"; limit: number }> {
  constructor(limit: number) {
    super({
      code: BaseExceptionCode.INSTANCE_LIMIT_EXCEEDED,
      statusCode: HttpStatus.CONFLICT,
      message: "Instance limit reached.",
      details: {
        reason: "LIMIT_EXCEEDED",
        limit,
      },
    });
  }
}

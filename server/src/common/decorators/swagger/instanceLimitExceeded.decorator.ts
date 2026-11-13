import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiConflictResponse } from "@nestjs/swagger";

export function ApiInstanceLimitExceededResponse() {
  return applyDecorators(
    ApiConflictResponse({
      description: "Limite de instâncias do usuário excedido.",
      type: ErrorResponseDto(
        "InstanceLimitExceededException",
        "Instance limit reached.",
        HttpStatus.CONFLICT,
        BaseExceptionCode.INSTANCE_LIMIT_EXCEEDED,
      ),
    }),
  );
}

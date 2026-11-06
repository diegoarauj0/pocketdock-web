import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiUnauthorizedResponse } from "@nestjs/swagger";

export function ApiInvalidSessionResponse() {
  return applyDecorators(
    ApiUnauthorizedResponse({
      description: "Sessão inválida.",
      type: ErrorResponseDto(
        "InvalidSessionException",
        "Invalid session.",
        HttpStatus.UNAUTHORIZED,
        BaseExceptionCode.INVALID_SESSION,
      ),
    }),
  );
}

import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiForbiddenResponse } from "@nestjs/swagger";

export function ApiInvalidTokenResponse() {
  return applyDecorators(
    ApiForbiddenResponse({
      description: "Token de acesso inválido, ausente ou expirado.",
      type: ErrorResponseDto(
        "InvalidTokenException",
        "Invalid token.",
        HttpStatus.FORBIDDEN,
        BaseExceptionCode.INVALID_TOKEN,
      ),
    }),
  );
}

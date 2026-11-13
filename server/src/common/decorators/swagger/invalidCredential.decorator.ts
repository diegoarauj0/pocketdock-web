import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiUnauthorizedResponse } from "@nestjs/swagger";

export function ApiInvalidCredentialResponse() {
  return applyDecorators(
    ApiUnauthorizedResponse({
      description: "Credenciais inválidas.",
      type: ErrorResponseDto(
        "InvalidCredentialException",
        "Invalid credential.",
        HttpStatus.UNAUTHORIZED,
        BaseExceptionCode.INVALID_CREDENTIAL,
      ),
    }),
  );
}

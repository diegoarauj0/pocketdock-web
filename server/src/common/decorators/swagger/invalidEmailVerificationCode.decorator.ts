import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiBadRequestResponse } from "@nestjs/swagger";

export function ApiInvalidEmailVerificationCodeResponse() {
  return applyDecorators(
    ApiBadRequestResponse({
      description: "Código de validação errado.",
      type: ErrorResponseDto(
        "InvalidEmailVerificationCodeException",
        "Invalid code.",
        HttpStatus.BAD_REQUEST,
        BaseExceptionCode.INVALID_EMAIL_VERIFICATION_CODE,
      ),
    }),
  );
}

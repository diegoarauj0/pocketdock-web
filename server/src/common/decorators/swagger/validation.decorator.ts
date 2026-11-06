import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { ApiBadRequestResponse } from "@nestjs/swagger";
import { applyDecorators } from "@nestjs/common";

export function ApiValidationResponse() {
  return applyDecorators(
    ApiBadRequestResponse({
      description: "Campo inválido (body, params ou query).",
      type: ErrorResponseDto("ValidationErrorException", "Invalid field.", 400, BaseExceptionCode.VALIDATION_ERROR),
    }),
  );
}

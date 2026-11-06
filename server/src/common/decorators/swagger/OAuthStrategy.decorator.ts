import { BaseExceptionCode } from "@/common/exceptions/base.exception.js";
import { ErrorResponseDto } from "@/common/dtos/errorResponse.dto.js";
import { applyDecorators, HttpStatus } from "@nestjs/common";
import { ApiBadGatewayResponse } from "@nestjs/swagger";

export function ApiOAuthStrategyErrorResponse() {
  return applyDecorators(
    ApiBadGatewayResponse({
      description: "Falha ao se comunicar com o provedor OAuth.",
      type: ErrorResponseDto(
        "OAuthStrategyException",
        "Failed to communicate with OAuth strategy.",
        HttpStatus.BAD_GATEWAY,
        BaseExceptionCode.OAUTH_STRATEGY_ERROR,
      ),
    }),
  );
}

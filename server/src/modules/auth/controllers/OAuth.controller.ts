import { ApiCreatedResponse, ApiFoundResponse, ApiOperation } from "@nestjs/swagger";
import { ApiInvalidOAuthStateResponse } from "@/common/decorators/swagger/invalidOAuthState.decorator.js";
import { ApiRateLimitExceededResponse } from "@/common/decorators/swagger/rateLimitExceeded.decorator.js";
import { ApiOAuthEmailConflictResponse } from "@/common/decorators/swagger/OAuthEmailConflict.decorator.js";
import { ApiOAuthStrategyErrorResponse } from "@/common/decorators/swagger/OAuthStrategy.decorator.js";
import { ApiValidationResponse } from "@/common/decorators/swagger/validation.decorator.js";
import { StrategyIDParamsDto, CallbackQueriesDto, AuthorizeResponseDto } from "../dtos/OAuth.dto.js";
import { SessionService } from "@/modules/sessions/services/session.service.js";
import { Controller, Get, Ip, Param, Post, Query, Res } from "@nestjs/common";
import { AllowAnonymous } from "../decorators/allowAnonymous.decorator.js";
import { SESSION_CONSTANT } from "@/modules/sessions/session.constant.js";
import { UserAgent } from "@/common/decorators/userAgent.decorator.js";
import { Cookie } from "@/common/decorators/cookie.decorator.js";
import { OAuthService } from "../services/OAuth.service.js";
import { Throttle } from "@nestjs/throttler";
import { AUTH_CONSTANT } from "../auth.constant.js";
import type { Response } from "express";
import { env } from "@/config/env.js";
import { SuccessResponseDto } from "@/common/dtos/successResponse.dto.js";

@Controller("api/oauth")
export class OAuthController {
  constructor(
    private readonly sessionService: SessionService,
    private readonly OAuthService: OAuthService,
  ) {}

  @ApiOperation({
    summary: "Callback da estratégia OAuth",
    description:
      "Recebe o código de autorização do provedor OAuth, valida o estado, cria a sessão e redireciona para a URL de sucesso.",
  })
  @ApiFoundResponse({ description: "Redireciona para a URL de sucesso com a sessão criada." })
  @AllowAnonymous()
  @ApiValidationResponse()
  @ApiInvalidOAuthStateResponse()
  @ApiOAuthEmailConflictResponse()
  @ApiOAuthStrategyErrorResponse()
  @Get("callback/:strategyID")
  @Throttle({ default: AUTH_CONSTANT.THROTTLE.OAUTH })
  @ApiRateLimitExceededResponse()
  public async callback(
    @Res({ passthrough: false }) res: Response,
    @Param() params: StrategyIDParamsDto,
    @Query() queries: CallbackQueriesDto,
    @Cookie("state") stateCookie: string,
    @UserAgent() userAgent: string,
    @Ip() ipAddress: string,
  ): Promise<void> {
    const { code, state } = queries;
    const { strategyID } = params;

    this.OAuthService.validateState(state, stateCookie);

    const user = await this.OAuthService.callback(strategyID, code);

    const { refresh } = await this.sessionService.create({
      userId: user.id,
      ipAddress,
      userAgent,
    });

    res.clearCookie("state", { path: `/api/oauth/callback/${strategyID}` }).cookie("refresh", refresh, {
      maxAge: SESSION_CONSTANT.SESSION_EXPIRES_IN_MS,
      secure: env.NODE_ENV === "production",
      path: "/api/auth/refresh",
      sameSite: "lax",
      httpOnly: true,
    });

    const successURL = new URL(env.OAUTH_SUCCESS_REDIRECT_URL);

    successURL.searchParams.set(
      AUTH_CONSTANT.OAUTH_SUCCESS_REDIRECT_QUERY_KEY,
      AUTH_CONSTANT.OAUTH_SUCCESS_REDIRECT_QUERY_VALUE,
    );

    res.redirect(successURL.toString());
  }

  @ApiOperation({
    summary: "Criar URL de autorização",
    description: "Gera a URL de autorização da estratégia OAuth e armazena o estado de verificação em cookie.",
  })
  @ApiCreatedResponse({
    description: "URL de autorização gerada com sucesso.",
    type: SuccessResponseDto(AuthorizeResponseDto),
  })
  @AllowAnonymous()
  @ApiValidationResponse()
  @Post("authorize/:strategyID")
  @Throttle({ default: AUTH_CONSTANT.THROTTLE.OAUTH })
  @ApiRateLimitExceededResponse()
  public createAuthorizeURL(
    @Param() { strategyID }: StrategyIDParamsDto,
    @Res({ passthrough: true }) res: Response,
  ): AuthorizeResponseDto {
    const { authorizeURL, state } = this.OAuthService.createAuthorizeURL(strategyID);

    res.cookie("state", state, {
      maxAge: AUTH_CONSTANT.OAUTH_STATE_EXPIRES_IN_MS,
      path: `/api/oauth/callback/${strategyID}`,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      httpOnly: true,
    });

    return { authorizeURL: authorizeURL, strategyID: strategyID };
  }
}

import { EmailVerificationModule } from "../emailVerification/emailVerification.module.js";
import { GoogleOAuthStrategy } from "./strategies/google.strategy.js";
import { OAuthStrategyRegistry } from "./OAuthStrategy.registry.js";
import { OAuthController } from "./controllers/OAuth.controller.js";
import { AuthController } from "./controllers/auth.controller.js";
import { AccountsModule } from "../accounts/accounts.module.js";
import { SessionModule } from "../sessions/session.module.js";
import { OAuthService } from "./services/OAuth.service.js";
import { CommonModule } from "@/common/common.module.js";
import { AuthService } from "./services/auth.service.js";
import { UsersModule } from "../users/users.module.js";
import { Module } from "@nestjs/common";
import { AdminGuard } from "./guards/admin.guard.js";
import { AuthGuard } from "./guards/auth.guard.js";
import { APP_GUARD } from "@nestjs/core";

@Module({
  imports: [CommonModule, EmailVerificationModule, UsersModule, SessionModule, AccountsModule],
  controllers: [AuthController, OAuthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: AdminGuard,
    },
    AuthService,
    OAuthService,
    OAuthStrategyRegistry,
    GoogleOAuthStrategy,
  ],
})
export class AuthModule {}

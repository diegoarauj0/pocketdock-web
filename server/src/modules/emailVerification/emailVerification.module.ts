import { CommonModule } from "@/common/common.module.js";
import { EmailVerificationCleanupJob } from "./jobs/emailVerificationCleanup.job.js";
import { ForgotPasswordVerificationStrategy } from "./strategies/forgotPasswordVerification.strategy.js";
import { EmailVerificationRepository } from "./repositories/emailVerification.repository.js";
import { SignUpVerificationStrategy } from "./strategies/signUpVerification.strategy.js";
import { EmailVerificationService } from "./services/emailVerification.service.js";
import { VerificationStrategyRegistry } from "./verificationStrategy.registry.js";
import { EmailVerificationEntity } from "./emailVerification.entity.js";
import { UsersModule } from "../users/users.module.js";
import { MailModule } from "../mail/mail.module.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [CommonModule, UsersModule, MailModule, TypeOrmModule.forFeature([EmailVerificationEntity])],
  providers: [
    EmailVerificationService,
    EmailVerificationCleanupJob,
    SignUpVerificationStrategy,
    ForgotPasswordVerificationStrategy,
    VerificationStrategyRegistry,
    EmailVerificationRepository,
  ],
  exports: [EmailVerificationService, EmailVerificationRepository],
})
export class EmailVerificationModule {}

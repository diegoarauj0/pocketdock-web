import { MailTemplateService } from "./services/mailTemplate.service.js";
import { MailTranslationService } from "./services/mailTranslation.service.js";
import { ResendMailStrategy } from "./strategies/resend.strategy.js";
import { LocalMailStrategy } from "./strategies/local.strategy.js";
import { MailStrategyRegistry } from "./mailStrategy.registry.js";
import { MailService } from "./services/mail.service.js";
import { Module } from "@nestjs/common";

@Module({
  providers: [
    MailService,
    MailTemplateService,
    MailTranslationService,
    MailStrategyRegistry,
    ResendMailStrategy,
    LocalMailStrategy,
  ],
  exports: [MailService, MailTranslationService],
})
export class MailModule {}

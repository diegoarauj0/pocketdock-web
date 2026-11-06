import { CommonModule } from "@/common/common.module.js";
import { SessionCleanupJob } from "./jobs/sessionCleanup.job.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { SessionService } from "./services/session.service.js";
import { SessionEntity } from "./session.entity.js";
import { JWTService } from "./services/jwt.service.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [CommonModule, TypeOrmModule.forFeature([SessionEntity])],
  providers: [SessionService, SessionRepository, JWTService, SessionCleanupJob],
  exports: [SessionService, SessionRepository],
})
export class SessionModule {}

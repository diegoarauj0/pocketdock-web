import { AdminBootstrapService } from "./services/adminBootstrap.service.js";
import { SessionModule } from "@/modules/sessions/session.module.js";
import { InstanceModule } from "@/modules/instances/instance.module.js";
import { UsersModule } from "@/modules/users/users.module.js";
import { AdminController } from "./controllers/admin.controller.js";
import { AdminService } from "./services/admin.service.js";
import { Module } from "@nestjs/common";

@Module({
  imports: [UsersModule, InstanceModule, SessionModule],
  controllers: [AdminController],
  providers: [AdminService, AdminBootstrapService],
})
export class AdminModule {}

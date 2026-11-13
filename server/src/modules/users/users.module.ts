import { UsersRepository } from "./repositories/users.repository.js";
import { UsersController } from "./controllers/users.controller.js";
import { InstanceModule } from "../instances/instance.module.js";
import { CommonModule } from "@/common/common.module.js";
import { UsersService } from "./services/users.service.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserEntity } from "./user.entity.js";
import { Module } from "@nestjs/common";

@Module({
  imports: [CommonModule, TypeOrmModule.forFeature([UserEntity]), InstanceModule],
  providers: [UsersService, UsersRepository],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}

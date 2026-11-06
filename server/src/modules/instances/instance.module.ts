import { InstanceCreationOutboxJob } from "./jobs/instanceCreationOutbox.job.js";
import { InstanceRemovalOutboxJob } from "./jobs/instanceRemovalOutbox.job.js";
import { InstanceRepository } from "./repositories/instance.repository.js";
import { InstancesController } from "./controllers/instances.controller.js";
import { DockerModule } from "@/infrastructure/docker/docker.module.js";
import { InstancesService } from "./services/instances.service.js";
import { CommonModule } from "@/common/common.module.js";
import { OutboxModule } from "@/infrastructure/outbox/outbox.module.js";
import { LockModule } from "@/infrastructure/lock/lock.module.js";
import { InstanceEntity } from "./instance.entity.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";

@Module({
  imports: [CommonModule, DockerModule, OutboxModule, LockModule, TypeOrmModule.forFeature([InstanceEntity])],
  providers: [InstancesService, InstanceCreationOutboxJob, InstanceRemovalOutboxJob, InstanceRepository],
  controllers: [InstancesController],
  exports: [InstancesService],
})
export class InstanceModule {}

import { OutboxEventRepository } from "./repositories/outboxEvent.repository.js";
import { OutboxEventService } from "./services/outboxEvent.service.js";
import { OutboxEventEntity } from "./entities/outboxEvent.entity.js";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

@Module({
  imports: [TypeOrmModule.forFeature([OutboxEventEntity]), DiscoveryModule],
  providers: [OutboxEventRepository, OutboxEventService],
  exports: [OutboxEventService],
})
export class OutboxModule {}
